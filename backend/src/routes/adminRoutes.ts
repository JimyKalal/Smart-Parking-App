import { Router } from 'express';
import { requireAdmin } from '../middleware/adminAuth';
import authenticateToken from '../middleware/authMiddleware';
import * as adminController from '../controllers/adminController';

const router = Router();

// All admin routes require authentication + admin role
router.use(authenticateToken);
router.use(requireAdmin);

// Dashboard Stats
// router.get('/stats/dashboard', adminController.getDashboardStats); // Deprecated
router.get('/zones', requireAdmin, adminController.getZonesStats);
router.get('/revenue', requireAdmin, adminController.getRevenueStats);
router.get('/users', requireAdmin, adminController.getUserStats);

// TODO: Add more admin routes
// - Parking management (zones, spots)
// - Bookings management
// - Users management
// - Violations
// - Notifications

export default router;
