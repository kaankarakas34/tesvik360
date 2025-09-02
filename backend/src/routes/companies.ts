import { Router } from 'express';
import { companyController } from '../controllers/companyController';
import { authenticate, authorize } from '../middleware/auth';
import { validate, commonSchemas } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { UserRole } from '@prisma/client';

const router = Router();

// Routes
router.get('/', authenticate, authorize(UserRole.ADMIN), asyncHandler(companyController.getCompanies));
router.get('/:id', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(commonSchemas.id), asyncHandler(companyController.getCompanyById));
router.put('/:id', authenticate, authorize(UserRole.ADMIN, UserRole.COMPANY), validate(commonSchemas.id), asyncHandler(companyController.updateCompany));
router.delete('/:id', authenticate, authorize(UserRole.ADMIN), validate(commonSchemas.id), asyncHandler(companyController.deleteCompany));

export default router;