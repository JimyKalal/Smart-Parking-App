import { Router } from 'express';
import authenticateToken from '../middleware/authMiddleware';
import * as walletController from '../controllers/walletController';

const router = Router();

// Wallet balance
router.get('/users/:id/wallet', authenticateToken, walletController.getWallet);
router.post('/users/:id/wallet/recharge', authenticateToken, walletController.rechargeWallet);

// Transactions
router.get('/users/:id/transactions', authenticateToken, walletController.getTransactions);

// Payment methods
router.get('/users/:id/payment-methods', authenticateToken, walletController.getPaymentMethods);
router.post('/users/:id/payment-methods', authenticateToken, walletController.addPaymentMethod);
router.delete('/users/:id/payment-methods/:methodId', authenticateToken, walletController.deletePaymentMethod);
router.put('/users/:id/payment-methods/:methodId/default', authenticateToken, walletController.setDefaultPaymentMethod);

export default router;
