import { Router } from 'express';
import { incentiveController } from '../controllers/incentiveController';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

router.get('/', asyncHandler(incentiveController.getIncentiveApplications));
router.put('/:id/approve', asyncHandler(incentiveController.approveIncentiveApplication));
router.put('/:id/reject', asyncHandler(incentiveController.rejectIncentiveApplication));

export default router;