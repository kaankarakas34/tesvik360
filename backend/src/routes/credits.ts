import { Router } from 'express';
import { creditController } from '../controllers/creditController';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '@prisma/client';

const router = Router();

// Get company credits
router.get('/', authenticate, authorize(UserRole.COMPANY), asyncHandler(creditController.getCredits));

// Purchase credits
router.post('/purchase', authenticate, authorize(UserRole.COMPANY), asyncHandler(creditController.purchaseCredits));

// Get credit transactions
router.get('/transactions', authenticate, authorize(UserRole.COMPANY), asyncHandler(creditController.getCreditTransactions));

// Use credits
router.post('/use', authenticate, authorize(UserRole.COMPANY), asyncHandler(creditController.useCredits));

// Assign credits (Admin only)
router.post('/assign', authenticate, authorize(UserRole.ADMIN), asyncHandler(creditController.assignCredits));

export default router;