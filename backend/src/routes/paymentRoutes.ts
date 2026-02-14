import { Router } from 'express';
import PaymentController from '../controllers/paymentController';
import authMiddleware from '../middleware/authMiddleware';

const router = Router();

router.get('/payments/:id', authMiddleware, PaymentController.getPaymentById);
router.post('/payments', authMiddleware, PaymentController.createPayment);
router.patch('/payments/:id/status', authMiddleware, PaymentController.updatePaymentStatus);

export default router;
