export enum NotificationType {
    BOOKING_CONFIRMED = 'BOOKING_CONFIRMED',
    BOOKING_EXPIRED = 'BOOKING_EXPIRED',
    BOOKING_EXTENDED = 'BOOKING_EXTENDED',
    PARKING_EXPIRING_SOON = 'PARKING_EXPIRING_SOON',
    RECHARGE_SUCCESS = 'RECHARGE_SUCCESS'
}

export interface NotificationPayload {
    title: string;
    body: string;
    data?: {
        screen?: string;
        bookingId?: string;
        spotNumber?: string;
        [key: string]: any;
    };
}
