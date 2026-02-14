import { Op } from 'sequelize';
import sequelize from '../src/config/database';
import Booking from '../src/models/booking';
import Spot from '../src/models/spot';

const forceExpire = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connected.');

        const now = new Date();
        console.log('Current Server Time (ISO):', now.toISOString());
        console.log('Current Server Time (Local):', now.toString());

        // Find all active bookings that have passed their end time
        // Logging the query condition
        console.log('Searching for bookings with end_time <=', now);

        const expiredBookings = await Booking.findAll({
            where: {
                status: 'active',
                end_time: {
                    [Op.lte]: now
                }
            },
            include: [Spot]
        });

        console.log(`Found ${expiredBookings.length} expired bookings.`);

        if (expiredBookings.length === 0) {
            // Debug: Print ANY active booking to see its end_time
            const anyActive = await Booking.findOne({ where: { status: 'active' } });
            if (anyActive) {
                console.log('DEBUG: Found an active booking (not expired). End time:', anyActive.end_time);
            } else {
                console.log('DEBUG: No active bookings found at all.');
            }
        }

        for (const booking of expiredBookings) {
            console.log(`Expiring Booking ID: ${booking.id}, End Time: ${booking.end_time}`);

            // Mark booking as completed
            booking.status = 'completed';
            await booking.save();

            // Free up the spot
            if (booking.Spot) {
                console.log(`  -> Freeing Spot ${booking.Spot.identifier} (Current occupied: ${booking.Spot.is_occupied})`);
                booking.Spot.is_occupied = false;
                await booking.Spot.save();
                console.log(`  -> Spot freed.`);
            } else {
                console.log('  -> No spot associated with this booking.');
            }
        }

        console.log('Done.');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
};

forceExpire();
