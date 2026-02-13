import { Router } from 'express';
import userController from '../controllers/userController';
import authenticateToken from '../middleware/authMiddleware';
import { upload } from '../middleware/uploadMiddleware';

const router = Router();

// Get user profile
router.get('/users/:userId', authenticateToken, userController.getProfile);

// Update user profile
router.put('/users/:userId', authenticateToken, userController.updateProfile);

// Upload profile image
router.post('/users/:userId/upload-image', authenticateToken, upload.single('image'), userController.uploadProfileImage);

// Change password
router.put('/users/:userId/password', authenticateToken, userController.changePassword);

// Register/Update push token
router.post('/users/:userId/push-token', authenticateToken, userController.registerPushToken);

router.delete('/users/:userId/push-token', authenticateToken, userController.clearPushToken);

export default router;
