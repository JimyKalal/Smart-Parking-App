import { Router } from 'express';
import BookingController from '../controllers/bookingController';
import authMiddleware from '../middleware/authMiddleware';

const router = Router();

router.post('/bookings', authMiddleware, BookingController.createBooking);
router.get('/bookings/:id', authMiddleware, BookingController.getBookingById);
router.get('/users/:userId/bookings', authMiddleware, BookingController.getUserBookings);
router.put('/bookings/:id/end', authMiddleware, BookingController.endBooking);

export default router;
