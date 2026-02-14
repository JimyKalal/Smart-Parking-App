import { Booking, Spot, User, Notification } from '../src/models';
import sequelize from '../src/config/database';
import { Op } from 'sequelize';
import notificationService from '../src/services/notificationService';
import { NotificationType } from '../src/types/notifications';

async function checkExpiry() {
    console.log(`[ExpiryCheck] Started at ${new Date().toISOString()}`);
    try {
        await sequelize.authenticate();

        const now = new Date();

        // 1. Handle Expired Bookings
        const expiredBookings = await Booking.findAll({
            where: {
                status: 'active',
                end_time: { [Op.lt]: now }
            },
            include: [Spot, User]
        });

        console.log(`[ExpiryCheck] Found ${expiredBookings.length} expired bookings.`);

        for (const booking of expiredBookings) {
            const t = await sequelize.transaction();
            try {
                // Mark booking as completed
                booking.status = 'completed';
                await booking.save({ transaction: t });

                // Free the spot
                if (booking.Spot) {
                    booking.Spot.is_occupied = false;
                    await booking.Spot.save({ transaction: t });
                }

                await t.commit();

                // Send notification
                await notificationService.sendBookingExpired(
                    booking.user_id,
                    booking.Spot?.identifier || 'Unknown'
                );

                console.log(`[ExpiryCheck] Processed expiry for booking #${booking.id}, user: ${booking.user_id}`);
            } catch (error) {
                await t.rollback();
                console.error(`[ExpiryCheck] Failed to process booking #${booking.id}:`, error);
            }
        }

        // 2. Handle "Expiring Soon" Bookings (e.g., in 15 minutes)
        const fiveMinFromNow = new Date(now.getTime() + 5 * 60000);
        const fifteenMinFromNow = new Date(now.getTime() + 15 * 60000);

        const expiringSoon = await Booking.findAll({
            where: {
                status: 'active',
                end_time: {
                    [Op.between]: [fiveMinFromNow, fifteenMinFromNow]
                }
            },
            include: [Spot]
        });

        console.log(`[ExpiryCheck] Found ${expiringSoon.length} bookings expiring soon.`);

        for (const booking of expiringSoon) {
            // Check if we already sent a notification for this booking
            const existingNotification = await Notification.findOne({
                where: {
                    user_id: booking.user_id,
                    type: NotificationType.PARKING_EXPIRING_SOON,
                    createdAt: {
                        [Op.gte]: new Date(now.getTime() - 60 * 60000) // Sent in last hour
                    },
                    metadata: {
                        bookingId: booking.id
                    }
                }
            });

            if (!existingNotification) {
                const minutesLeft = Math.round((new Date(booking.end_time).getTime() - now.getTime()) / 60000);
                await notificationService.sendParkingExpiringSoon(
                    booking.user_id,
                    booking.Spot?.identifier || 'Unknown',
                    minutesLeft
                );
                console.log(`[ExpiryCheck] Sent expiring soon alert for booking #${booking.id} (${minutesLeft}m left)`);
            }
        }

        console.log('[ExpiryCheck] Finished successfully.');
        process.exit(0);
    } catch (error) {
        console.error('[ExpiryCheck] Fatal error:', error);
        process.exit(1);
    }
}

checkExpiry();
