import { Request, Response } from 'express';
import Booking from '../models/booking';
import Payment from '../models/payment';
import Spot from '../models/spot';
import ParkingZone from '../models/parkingZone';
import User from '../models/user';
import Transaction from '../models/transaction';
import sequelize from '../config/database';
import { Op } from 'sequelize';
import notificationService from '../services/notificationService';

class BookingController {
    public async createBooking(req: Request, res: Response) {
        const t = await sequelize.transaction();
        try {
            console.log('--- START BOOKING CREATION ---');
            console.log('Request Body:', req.body);

            const { spot_id, start_time, end_time } = req.body;
            // Get user_id from auth middleware
            const user = (req as any).user;
            console.log('Authenticated User:', user);

            if (!user || !user.id) {
                console.error('User not authenticated or ID missing');
                await t.rollback();
                return res.status(401).json({ error: 'User not authenticated' });
            }

            const user_id = user.id;
            const now = new Date();

            // Check if user already has an active booking
            const activeUserBooking = await Booking.findOne({
                where: {
                    user_id,
                    status: 'active',
                    start_time: { [Op.lte]: now },
                    end_time: { [Op.gt]: now }
                },
                transaction: t
            });

            if (activeUserBooking) {
                console.warn('User already has an active booking:', activeUserBooking.id);
                await t.rollback();
                return res.status(403).json({ error: 'You already have an active parking session. End it before booking a new one.' });
            }

            // Fetch spot details with zone for pricing
            const spot: any = await Spot.findByPk(spot_id, {
                include: [{ model: ParkingZone }], // Use imported model
                transaction: t
            });

            if (!spot) {
                console.error('Spot not found');
                await t.rollback();
                return res.status(404).json({ error: 'Spot not found' });
            }

            if (spot.is_occupied) {
                console.warn('Spot is currently occupied (physically)');
                // Optional: decide if we allow booking physically occupied spots for future?
                // For now, assuming standard warnings.
            }

            // Check overlap
            console.log(`Checking overlap for spot ${spot_id} between ${start_time} and ${end_time}`);

            const existingBooking = await Booking.findOne({
                where: {
                    spot_id,
                    status: 'active',
                    [Op.or]: [
                        {
                            start_time: {
                                [Op.between]: [start_time, end_time]
                            }
                        },
                        {
                            end_time: {
                                [Op.between]: [start_time, end_time]
                            }
                        },
                        {
                            [Op.and]: [
                                { start_time: { [Op.lte]: start_time } },
                                { end_time: { [Op.gte]: end_time } }
                            ]
                        }
                    ]
                },
                transaction: t
            });

            if (existingBooking) {
                console.warn('Booking overlap found:', existingBooking.toJSON());
                await t.rollback();
                return res.status(409).json({ error: 'Spot is already booked for this time range' });
            }

            // Calculate Price
            const start = new Date(start_time);
            const end = new Date(end_time);

            // Validate dates
            if (isNaN(start.getTime()) || isNaN(end.getTime())) {
                await t.rollback();
                return res.status(400).json({ error: 'Invalid start_time or end_time' });
            }

            const durationHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);

            if (durationHours <= 0) {
                await t.rollback();
                return res.status(400).json({ error: 'End time must be after start time' });
            }

            // Access hourly rate safely
            const zone = (spot as any).ParkingZone;
            const hourlyRate = zone ? parseFloat(zone.hourly_rate) : 50.00; // Default fallback matches zone 1

            let calculatedPrice = durationHours * hourlyRate;
            if (isNaN(calculatedPrice)) calculatedPrice = 0;

            const total_price = Math.max(0, parseFloat(calculatedPrice.toFixed(2)));

            // --- ATOMIC FINANCIAL OPERATIONS ---
            // 1. Check & Update Wallet (Atomically)
            const dbUser = await User.findByPk(user_id, { transaction: t, lock: true });
            if (!dbUser) {
                await t.rollback();
                return res.status(404).json({ error: 'User not found' });
            }

            if (dbUser.wallet_balance < total_price) {
                await t.rollback();
                return res.status(402).json({ error: `Insufficient funds. Wallet: ₹${dbUser.wallet_balance}, Need: ₹${total_price}` });
            }

            dbUser.wallet_balance -= total_price;
            await dbUser.save({ transaction: t });

            // 2. Create Booking
            console.log('Creating booking record with price:', total_price);
            const booking = await Booking.create({
                user_id,
                spot_id,
                start_time,
                end_time,
                total_price,
                status: 'active'
            }, { transaction: t });

            // Update Spot to occupied
            spot.is_occupied = true;
            await spot.save({ transaction: t });

            // 3. Create Transaction Record (Financial Ledger)
            await Transaction.create({
                user_id,
                booking_id: booking.id,
                type: 'booking_payment',
                amount: total_price,
                status: 'completed',
                payment_method: 'wallet',
                description: `Parking at ${zone?.name || 'Spot ' + spot.identifier}`,
                metadata: {
                    hours: durationHours,
                    rate: hourlyRate
                }
            }, { transaction: t });

            console.log('Booking and Transaction created. Committed.');
            await t.commit();

            // Send Notification (Async, don't block response)
            notificationService.sendBookingConfirmed(
                user_id,
                spot.identifier,
                booking.id
            ).catch((err: any) => console.error('Failed to send booking notification:', err));

            res.status(201).json(booking);
        } catch (error: any) {
            console.error('CRITICAL BOOKING ERROR:', error);
            if (error.original) {
                console.error('SQL Error:', error.original);
            }
            await t.rollback();
            res.status(500).json({ error: 'Failed to create booking', details: error.message });
        }
    }

    public async getBookingById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            // Removed parseInt for UUID
            const booking = await Booking.findByPk(id as any);
            if (!booking) {
                return res.status(404).json({ error: 'Booking not found' });
            }
            res.status(200).json(booking);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch booking' });
        }
    }

    public async getUserBookings(req: Request, res: Response) {
        try {
            const { userId } = req.params;
            const bookings = await Booking.findAll({
                where: { user_id: userId },
                include: [
                    {
                        model: Spot,
                        include: [ParkingZone]
                    }
                ],
                order: [['start_time', 'DESC']]
            });
            res.status(200).json(bookings);
        } catch (error) {
            console.error('Error fetching user bookings:', error);
            res.status(500).json({ error: 'Failed to fetch user bookings' });
        }
    }

    public async endBooking(req: Request, res: Response) {
        const t = await sequelize.transaction();
        try {
            const { id } = req.params;
            const user = (req as any).user;

            const booking = await Booking.findOne({
                where: { id, user_id: user.id },
                transaction: t
            });

            if (!booking) {
                await t.rollback();
                return res.status(404).json({ error: 'Booking not found' });
            }

            // Set end_time to now to "end" it
            await booking.update({
                end_time: new Date(),
                status: 'completed'
            }, { transaction: t });

            // Reward loyalty points
            const userModel = await User.findByPk(user.id, { transaction: t });
            if (userModel) {
                await userModel.increment('loyalty_points', { by: 10, transaction: t });
            }

            await t.commit();
            res.status(200).json({ message: 'Booking ended successfully', booking });
        } catch (error: any) {
            await t.rollback();
            res.status(500).json({ error: 'Failed to end booking', details: error.message });
        }
    }
}

export default new BookingController();
