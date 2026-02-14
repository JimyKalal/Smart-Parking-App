import { Expo, ExpoPushMessage, ExpoPushTicket } from 'expo-server-sdk';
import NotificationModel from '../models/notification';
import User from '../models/user';
import { NotificationType } from '../types/notifications';

class NotificationService {
    private expo: Expo;

    constructor() {
        this.expo = new Expo();
    }

    // Create notification in database
    public async createNotification(
        userId: number | string,
        type: string,
        message: string,
        metadata: any = {}
    ): Promise<NotificationModel> {
        try {
            const notification = await NotificationModel.create({
                user_id: userId,
                type,
                message,
                metadata,
                is_read: false
            });
            return notification;
        } catch (error) {
            console.error('Error creating notification:', error);
            throw error;
        }
    }

    // Send push notification via Expo
    private async sendPushNotification(
        pushToken: string,
        title: string,
        body: string,
        data?: any
    ): Promise<boolean> {
        // Validate push token
        if (!Expo.isExpoPushToken(pushToken)) {
            console.error(`Invalid Expo push token: ${pushToken}`);
            return false;
        }

        const message: ExpoPushMessage = {
            to: pushToken,
            sound: 'default',
            title,
            body,
            data: data || {},
        };

        try {
            const ticketChunk = await this.expo.sendPushNotificationsAsync([message]);
            const ticket = ticketChunk[0];

            if (ticket.status === 'error') {
                console.error(`Error sending push notification: ${ticket.message}`);

                // Handle invalid token
                if (ticket.details?.error === 'DeviceNotRegistered') {
                    console.log(`Token ${pushToken} is invalid, should be cleared from database`);
                    return false;
                }
            }

            return ticket.status === 'ok';
        } catch (error) {
            console.error('Error sending push notification:', error);
            return false;
        }
    }

    // Send batch push notifications
    private async sendBatchPushNotifications(
        messages: ExpoPushMessage[]
    ): Promise<ExpoPushTicket[]> {
        const chunks = this.expo.chunkPushNotifications(messages);
        const tickets: ExpoPushTicket[] = [];

        for (const chunk of chunks) {
            try {
                const ticketChunk = await this.expo.sendPushNotificationsAsync(chunk);
                tickets.push(...ticketChunk);
            } catch (error) {
                console.error('Error sending push notification chunk:', error);
            }
        }

        return tickets;
    }

    // Typed notification methods
    public async sendBookingConfirmed(
        userId: number | string,
        spotNumber: string,
        bookingId: number | string
    ): Promise<void> {
        try {
            // Create database notification
            await this.createNotification(
                userId,
                NotificationType.BOOKING_CONFIRMED,
                `Your booking for spot ${spotNumber} has been confirmed.`,
                { bookingId, spotNumber }
            );

            // Send push notification - DISABLED to avoid double notification with local alert
            /*
            const user = await User.findByPk(userId);
            if (user?.push_token) {
                const success = await this.sendPushNotification(
                    user.push_token,
                    'Booking Confirmed',
                    `Your booking for spot ${spotNumber} has been confirmed.`,
                    {
                        screen: 'ActiveBooking',
                        bookingId,
                        spotNumber
                    }
                );

                // Clear invalid token
                if (!success) {
                    await this.clearInvalidToken(userId);
                }
            }
            */
        } catch (error) {
            console.error('Error sending booking confirmed notification:', error);
        }
    }

    public async sendBookingExpired(
        userId: number | string,
        spotNumber: string
    ): Promise<void> {
        try {
            await this.createNotification(
                userId,
                NotificationType.BOOKING_EXPIRED,
                `Your booking for spot ${spotNumber} has expired.`,
                { spotNumber }
            );

            const user = await User.findByPk(userId);
            if (user?.push_token) {
                const success = await this.sendPushNotification(
                    user.push_token,
                    'Booking Expired',
                    `Your booking for spot ${spotNumber} has expired.`,
                    { spotNumber }
                );

                if (!success) {
                    await this.clearInvalidToken(userId);
                }
            }
        } catch (error) {
            console.error('Error sending booking expired notification:', error);
        }
    }

    public async sendParkingExpiringSoon(
        userId: number | string,
        spotNumber: string,
        minutesLeft: number
    ): Promise<void> {
        try {
            await this.createNotification(
                userId,
                NotificationType.PARKING_EXPIRING_SOON,
                `Your parking at spot ${spotNumber} expires in ${minutesLeft} minutes.`,
                { spotNumber, minutesLeft }
            );

            const user = await User.findByPk(userId);
            if (user?.push_token) {
                const success = await this.sendPushNotification(
                    user.push_token,
                    'Parking Expiring Soon',
                    `Your parking at spot ${spotNumber} expires in ${minutesLeft} minutes.`,
                    { spotNumber, minutesLeft }
                );

                if (!success) {
                    await this.clearInvalidToken(userId);
                }
            }
        } catch (error) {
            console.error('Error sending parking expiring soon notification:', error);
        }
    }

    public async sendRechargeSuccess(
        userId: number | string,
        amount: number,
        newBalance: number
    ): Promise<void> {
        try {
            await this.createNotification(
                userId,
                NotificationType.RECHARGE_SUCCESS,
                `Your wallet has been recharged with ₹${amount}. New balance: ₹${newBalance}.`,
                { amount, newBalance }
            );

            const user = await User.findByPk(userId);
            if (user?.push_token) {
                const success = await this.sendPushNotification(
                    user.push_token,
                    'Recharge Successful 💰',
                    `₹${amount} added successfully. Your new balance is ₹${newBalance}.`,
                    {
                        screen: 'Wallet',
                        amount,
                        newBalance
                    }
                );

                if (!success) {
                    await this.clearInvalidToken(userId);
                }
            }
        } catch (error) {
            console.error('Error sending recharge success notification:', error);
        }
    }

    // Clear invalid token from database
    private async clearInvalidToken(userId: number | string): Promise<void> {
        try {
            await User.update(
                { push_token: null },
                { where: { id: userId } }
            );
            console.log(`Cleared invalid push token for user ${userId}`);
        } catch (error) {
            console.error('Error clearing invalid token:', error);
        }
    }

    // Get user notifications
    public async getUserNotifications(userId: number | string): Promise<NotificationModel[]> {
        return await NotificationModel.findAll({
            where: { user_id: userId },
            order: [['createdAt', 'DESC']]
        });
    }

    // Mark notification as read
    public async markAsRead(notificationId: number): Promise<boolean> {
        const [updated] = await NotificationModel.update(
            { is_read: true },
            { where: { id: notificationId } }
        );
        return updated > 0;
    }

    // Mark all notifications as read for a user
    public async markAllAsRead(userId: number | string): Promise<boolean> {
        try {
            await NotificationModel.update(
                { is_read: true },
                { where: { user_id: userId, is_read: false } }
            );
            return true;
        } catch (error) {
            console.error('Error marking all notifications as read:', error);
            return false;
        }
    }
}

export default new NotificationService();
