import { Router } from 'express';
import ParkingZoneController from '../controllers/parkingZoneController';
import authMiddleware from '../middleware/authMiddleware';

const router = Router();

// Public routes (or protected?) Usually public to see map, but requirement 2 says "As a user...".
// Assuming authenticated user.
router.get('/zones', authMiddleware, ParkingZoneController.getAllZones);
router.get('/zones/nearby', authMiddleware, ParkingZoneController.getNearbyParkingZones);
router.get('/zones/:id', authMiddleware, ParkingZoneController.getZoneById);

export default router;
