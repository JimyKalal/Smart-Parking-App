import { Request, Response } from 'express';
import notificationService from '../services/notificationService';
import User from '../models/user';

class NotificationController {
    public async getUserNotifications(req: Request, res: Response) {
        try {
            const { userId } = req.params;
            const authenticatedUserId = (req as any).user.id;

            // Verify access
            if (parseInt(userId as string) !== authenticatedUserId) {
                return res.status(403).json({ error: 'Access denied' });
            }

            const notifications = await notificationService.getUserNotifications(userId as string);
            res.status(200).json(notifications);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch notifications' });
        }
    }

    public async markAsRead(req: Request, res: Response) {
        try {
            const { userId, id } = req.params;
            const authenticatedUserId = (req as any).user.id;

            if (parseInt(userId as string) !== authenticatedUserId) {
                return res.status(403).json({ error: 'Access denied' });
            }

            const notificationId = parseInt(id as string, 10);
            const success = await notificationService.markAsRead(notificationId);

            if (success) {
                res.status(200).json({ message: 'Notification marked as read' });
            } else {
                res.status(404).json({ error: 'Notification not found' });
            }
        } catch (error) {
            res.status(500).json({ error: 'Failed to update notification' });
        }
    }

    public async markAllAsRead(req: Request, res: Response) {
        try {
            const { userId } = req.params;
            const authenticatedUserId = (req as any).user.id;

            if (parseInt(userId as string) !== authenticatedUserId) {
                return res.status(403).json({ error: 'Access denied' });
            }

            const success = await notificationService.markAllAsRead(userId as string);
            if (success) {
                res.status(200).json({ message: 'All notifications marked as read' });
            } else {
                res.status(500).json({ error: 'Failed to mark notifications as read' });
            }
        } catch (error) {
            res.status(500).json({ error: 'Failed to update notifications' });
        }
    }
    // DEBUG: Check all tokens
    public async getAllTokens(req: Request, res: Response) {
        try {
            const users = await User.findAll({
                attributes: ['id', 'name', 'email', 'push_token']
            });
            res.json(users);
        } catch (error) {
            res.status(500).json({ error: 'Failed to fetch tokens' });
        }
    }
}

export default new NotificationController();
