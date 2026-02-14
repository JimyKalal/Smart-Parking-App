import { Request, Response } from 'express';
import { User, Transaction, PaymentMethod } from '../models';
import { Op } from 'sequelize';
import sequelize from '../config/database';
import notificationService from '../services/notificationService';

/**
 * Get user wallet balance
 * GET /api/users/:id/wallet
 */
export const getWallet = async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);

        // Verify user owns this wallet or is admin
        if (req.user.id !== parseInt(id) && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        const user = await User.findByPk(parseInt(id), {
            attributes: ['id', 'name', 'wallet_balance', 'loyalty_points']
        });

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({
            balance: parseFloat(user.wallet_balance as any) || 0,
            loyaltyPoints: user.loyalty_points,
            currency: '₹'
        });
    } catch (error) {
        console.error('Get wallet error:', error);
        res.status(500).json({ message: 'Failed to fetch wallet' });
    }
};

/**
 * Recharge wallet
 * POST /api/users/:id/wallet/recharge
 * Body: { amount, paymentMethod, metadata? }
 */
export const rechargeWallet = async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);
        const { amount, paymentMethod, metadata = {} } = req.body;

        // Verify user owns this wallet
        if (req.user.id !== parseInt(id)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        if (!amount || amount <= 0) {
            return res.status(400).json({ message: 'Invalid amount' });
        }

        const user = await User.findByPk(parseInt(id));
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Begin transaction
        const t = await sequelize.transaction();

        try {
            // Create transaction record
            const transaction = await Transaction.create({
                user_id: parseInt(id),
                type: 'wallet_recharge',
                amount,
                payment_method: paymentMethod || 'upi',
                status: 'completed', // In production, this would be 'pending' until payment confirmation
                description: `Wallet recharge of ₹${amount}`,
                metadata
            }, { transaction: t });

            // Update user wallet balance
            const newBalance = parseFloat(user.wallet_balance as any) + parseFloat(amount);
            await user.update({ wallet_balance: newBalance }, { transaction: t });

            await t.commit();

            // Send notification (Async)
            notificationService.sendRechargeSuccess(
                id,
                amount,
                newBalance
            ).catch(err => console.error('Failed to send recharge notification:', err));

            res.json({
                message: 'Wallet recharged successfully',
                transaction: {
                    id: transaction.id,
                    amount: transaction.amount,
                    status: transaction.status
                },
                newBalance
            });
        } catch (error) {
            await t.rollback();
            throw error;
        }
    } catch (error) {
        console.error('Recharge wallet error:', error);
        res.status(500).json({ message: 'Failed to recharge wallet' });
    }
};

/**
 * Get transaction history
 * GET /api/users/:id/transactions?limit=20&offset=0
 */
export const getTransactions = async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);
        const { limit = 20, offset = 0 } = req.query;

        // Verify user owns these transactions or is admin
        if (req.user.id !== parseInt(id) && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Access denied' });
        }

        const transactions = await Transaction.findAll({
            where: { user_id: parseInt(id) },
            limit: parseInt(String(limit)),
            offset: parseInt(String(offset)),
            order: [['created_at', 'DESC']],
            attributes: ['id', 'type', 'amount', 'payment_method', 'status', 'description', 'created_at']
        });

        const count = await Transaction.count({ where: { user_id: parseInt(id) } });

        res.json({
            transactions,
            total: count,
            limit: parseInt(String(limit)),
            offset: parseInt(String(offset))
        });
    } catch (error) {
        console.error('Get transactions error:', error);
        res.status(500).json({ message: 'Failed to fetch transactions' });
    }
};

/**
 * Get user payment methods
 * GET /api/users/:id/payment-methods
 */
export const getPaymentMethods = async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);

        if (req.user.id !== parseInt(id)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const methods = await PaymentMethod.findAll({
            where: { user_id: parseInt(id) },
            order: [['is_default', 'DESC'], ['created_at', 'DESC']]
        });

        res.json({ paymentMethods: methods });
    } catch (error) {
        console.error('Get payment methods error:', error);
        res.status(500).json({ message: 'Failed to fetch payment methods' });
    }
};

/**
 * Add payment method
 * POST /api/users/:id/payment-methods
 * Body: { type: 'card'|'upi', cardLastFour?, cardBrand?, upiId?, isDefault? }
 */
export const addPaymentMethod = async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);
        const { type, cardLastFour, cardBrand, upiId, isDefault = false } = req.body;

        if (req.user.id !== parseInt(id)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        if (!type || !['card', 'upi'].includes(type)) {
            return res.status(400).json({ message: 'Invalid payment method type' });
        }

        // If setting as default, unset other defaults
        if (isDefault) {
            await PaymentMethod.update(
                { is_default: false },
                { where: { user_id: parseInt(id) } }
            );
        }

        const method = await PaymentMethod.create({
            user_id: parseInt(id),
            type,
            card_last_four: cardLastFour,
            card_brand: cardBrand,
            upi_id: upiId,
            is_default: isDefault
        });

        res.status(201).json({
            message: 'Payment method added successfully',
            paymentMethod: method
        });
    } catch (error) {
        console.error('Add payment method error:', error);
        res.status(500).json({ message: 'Failed to add payment method' });
    }
};

/**
 * Delete payment method
 * DELETE /api/users/:id/payment-methods/:methodId
 */
export const deletePaymentMethod = async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);
        const methodId = String(req.params.methodId);

        if (req.user.id !== parseInt(id)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const method = await PaymentMethod.findOne({
            where: { id: parseInt(methodId), user_id: parseInt(id) }
        });

        if (!method) {
            return res.status(404).json({ message: 'Payment method not found' });
        }

        await method.destroy();

        res.json({ message: 'Payment method deleted successfully' });
    } catch (error) {
        console.error('Delete payment method error:', error);
        res.status(500).json({ message: 'Failed to delete payment method' });
    }
};

/**
 * Set default payment method
 * PUT /api/users/:id/payment-methods/:methodId/default
 */
export const setDefaultPaymentMethod = async (req: Request, res: Response) => {
    try {
        const id = String(req.params.id);
        const methodId = String(req.params.methodId);

        if (req.user.id !== parseInt(id)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const method = await PaymentMethod.findOne({
            where: { id: parseInt(methodId), user_id: parseInt(id) }
        });

        if (!method) {
            return res.status(404).json({ message: 'Payment method not found' });
        }

        // Unset all defaults
        await PaymentMethod.update(
            { is_default: false },
            { where: { user_id: parseInt(id) } }
        );

        // Set this as default
        await method.update({ is_default: true });

        res.json({ message: 'Default payment method updated' });
    } catch (error) {
        console.error('Set default payment method error:', error);
        res.status(500).json({ message: 'Failed to update default payment method' });
    }
};
