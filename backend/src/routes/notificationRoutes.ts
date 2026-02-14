import { Router } from 'express';
import notificationController from '../controllers/notificationController';
import authenticate from '../middleware/authMiddleware';

const router = Router();

router.get('/users/:userId/notifications', authenticate, notificationController.getUserNotifications);
router.put('/users/:userId/notifications/:id', authenticate, notificationController.markAsRead);
router.put('/users/:userId/notifications', authenticate, notificationController.markAllAsRead);

// DEBUG ROUTE
router.get('/debug-tokens', notificationController.getAllTokens);

export default router;
