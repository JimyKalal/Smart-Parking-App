
import { Router } from 'express';
import { getParkingNearby } from '../controllers/osmController';

const router = Router();

router.get('/parking', getParkingNearby);

export default router;
