import { Router } from 'express';
import { consultantController } from '../controllers/consultantController';
import { authenticate, authorize } from '../middleware/auth';
import { validate, commonSchemas } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { UserRole } from '@prisma/client';

const router = Router();

// Routes
router.get('/', authenticate, authorize(UserRole.ADMIN), asyncHandler(consultantController.getConsultants));
router.get('/:id', authenticate, authorize(UserRole.ADMIN, UserRole.CONSULTANT), validate(commonSchemas.id), asyncHandler(consultantController.getConsultantById));
router.put('/:id', authenticate, authorize(UserRole.ADMIN, UserRole.CONSULTANT), validate(commonSchemas.id), asyncHandler(consultantController.updateConsultant));
router.delete('/:id', authenticate, authorize(UserRole.ADMIN), validate(commonSchemas.id), asyncHandler(consultantController.deleteConsultant));

export default router;