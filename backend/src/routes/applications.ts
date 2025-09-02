import { Router } from 'express';
import { applicationController } from '../controllers/applicationController';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { UserRole } from '@prisma/client';

const router = Router();

router.get('/', authenticate, authorize(UserRole.ADMIN), asyncHandler(applicationController.getApplications));
router.put('/:id/approve', authenticate, authorize(UserRole.ADMIN), asyncHandler(applicationController.approveApplication));
router.put('/:id/reject', authenticate, authorize(UserRole.ADMIN), asyncHandler(applicationController.rejectApplication));

export default router;