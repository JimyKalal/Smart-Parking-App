import { Request, Response } from 'express';
import User from '../models/user';
import bcrypt from 'bcryptjs';

interface AuthRequest extends Request {
    user?: any;
}

class UserController {
    // Update user profile (name, etc.)
    public async updateProfile(req: Request, res: Response) {
        try {
            const { userId } = req.params;
            const { name } = req.body;

            const user = await User.findByPk(userId as string);

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            // Update user fields
            if (name !== undefined) {
                user.name = name;
            }

            await user.save();

            // Return updated user (without password)
            const { password, ...userWithoutPassword } = user.toJSON();
            res.status(200).json(userWithoutPassword);
        } catch (error) {
            console.error('Error updating profile:', error);
            res.status(500).json({ error: 'Failed to update profile' });
        }
    }

    // Change password
    public async changePassword(req: Request, res: Response) {
        try {
            const { userId } = req.params;
            const { currentPassword, newPassword } = req.body;

            if (!currentPassword || !newPassword) {
                return res.status(400).json({ error: 'Current password and new password are required' });
            }

            const user = await User.findByPk(userId as string);

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            // Verify current password
            const isValidPassword = await bcrypt.compare(currentPassword, user.password);

            if (!isValidPassword) {
                return res.status(401).json({ error: 'Current password is incorrect' });
            }

            // Hash new password
            const hashedPassword = await bcrypt.hash(newPassword, 10);
            user.password = hashedPassword;
            await user.save();

            res.status(200).json({ message: 'Password changed successfully' });
        } catch (error) {
            console.error('Error changing password:', error);
            res.status(500).json({ error: 'Failed to change password' });
        }
    }

    // Get user profile
    public async getProfile(req: Request, res: Response) {
        try {
            const { userId } = req.params;

            const user = await User.findByPk(userId as string);

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            // Return user without password
            const { password, ...userWithoutPassword } = user.toJSON();
            res.status(200).json(userWithoutPassword);
        } catch (error) {
            console.error('Error fetching profile:', error);
            res.status(500).json({ error: 'Failed to fetch profile' });
        }
    }

    // Register/Update push token
    public async registerPushToken(req: AuthRequest, res: Response) {
        try {
            const { userId } = req.params;
            const { pushToken } = req.body;

            console.log(`[PushToken] Registering token for user ${userId}`);
            console.log(`[PushToken] Token: ${pushToken}`);

            if (!pushToken) {
                console.warn('[PushToken] Token is missing in request body');
                return res.status(400).json({ error: 'Push token is required' });
            }

            const user = await User.findByPk(userId as string);

            if (!user) {
                console.warn(`[PushToken] User ${userId} not found`);
                return res.status(404).json({ error: 'User not found' });
            }

            user.push_token = pushToken;
            await user.save();

            console.log(`[PushToken] Successfully saved token for user ${user.name}`);
            res.status(200).json({ message: 'Push token registered successfully' });
        } catch (error) {
            console.error('Error registering push token:', error);
            res.status(500).json({ error: 'Failed to register push token' });
        }
    }

    // Clear push token (on logout)
    public async clearPushToken(req: AuthRequest, res: Response) {
        try {
            const { userId } = req.params;

            const user = await User.findByPk(userId as string);

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            user.push_token = undefined;
            await user.save();

            res.status(200).json({ message: 'Push token cleared successfully' });
        } catch (error) {
            console.error('Error clearing push token:', error);
            res.status(500).json({ error: 'Failed to clear push token' });
        }
    }

    // Upload profile image
    public async uploadProfileImage(req: Request, res: Response) {
        try {
            const { userId } = req.params;
            const file = (req as any).file;

            if (!file) {
                return res.status(400).json({ error: 'Please upload an image' });
            }

            const user = await User.findByPk(userId as string);

            if (!user) {
                return res.status(404).json({ error: 'User not found' });
            }

            // Update user profile_image_url
            // In a real app, you might want to prepend the base URL
            const imageUrl = `/uploads/${file.filename}`;
            user.profile_image_url = imageUrl;
            await user.save();

            res.status(200).json({
                message: 'Profile image uploaded successfully',
                profile_image_url: imageUrl
            });
        } catch (error) {
            console.error('Error uploading profile image:', error);
            res.status(500).json({ error: 'Failed to upload profile image' });
        }
    }
}

export default new UserController();
