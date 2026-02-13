import { Request, Response } from 'express';
import Payment from '../models/payment';
import Booking from '../models/booking';
import notificationService from '../services/notificationService';

class PaymentController {
    public async getPaymentById(req: Request, res: Response) {
        try {
            const { id } = req.params;
            // Removed parseInt for UUID
            const payment = await Payment.findByPk(id as any, {
                include: [{ model: Booking }]
            });

            if (!payment) {
                return res.status(404).json({ error: 'Payment not found' });
            }

            res.status(200).json(payment);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch payment' });
        }
    }

    // Manually create (or webhook update)
    public async createPayment(req: Request, res: Response) {
        // This might be for marking payment as completed or adding details
        // But typically created via booking
        res.status(501).json({ error: 'Not implemented (Payments created via booking)' });
    }

    public async updatePaymentStatus(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { status } = req.body; // 'completed', 'failed'
            // Removed parseInt for UUID

            const payment = await Payment.findByPk(id as any);
            if (!payment) {
                return res.status(404).json({ error: 'Payment not found' });
            }

            payment.status = status;
            await payment.save();

            if (status === 'completed') {
                // Fetch booking to get user_id
                const booking = await Booking.findByPk(payment.booking_id);
                if (booking) {
                    notificationService.createNotification(
                        booking.user_id as any,
                        'payment_success',
                        `Payment of $${payment.amount} for booking #${booking.id} was successful.`,
                        { paymentId: payment.id, bookingId: booking.id }
                    ).catch((err: any) => console.error('Failed to send payment notification:', err));
                }
            }

            res.status(200).json(payment);
        } catch (error) {
            res.status(500).json({ error: 'Failed to update payment status' });
        }
    }
}

export default new PaymentController();
