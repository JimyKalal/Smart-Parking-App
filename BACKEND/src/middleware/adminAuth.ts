import { Request, Response, NextFunction } from 'express';
import { User } from '../models';

// Extend Express Request type to include user
declare global {
    namespace Express {
        interface Request {
            user?: any;
        }
    }
}

/**
 * Middleware to check if the authenticated user has admin role
 */
export const requireAdmin = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // Check if user is authenticated (assumes auth middleware ran first)
        if (!req.user || !req.user.id) {
            return res.status(401).json({ message: 'Authentication required' });
        }

        // Fetch user with role
        const user = await User.findByPk(req.user.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Check if user has admin role
        if (user.role !== 'admin') {
            return res.status(403).json({
                message: 'Access denied. Admin privileges required.'
            });
        }

        // User is admin, proceed
        next();
    } catch (error) {
        console.error('Admin middleware error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
