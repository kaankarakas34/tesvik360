import { Router } from 'express';
import { z } from 'zod';
import { userController } from '../controllers/userController';
import { authenticate, authorize } from '../middleware/auth';
import { validate, commonSchemas } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';
import { UserRole } from '@prisma/client';

const router = Router();

// Validation schemas
const updateUserSchema = z.object({
  body: z.object({
    firstName: z.string().min(1, 'First name is required').optional(),
    lastName: z.string().min(1, 'Last name is required').optional(),
    phone: z.string().optional(),
    isActive: z.boolean().optional(),
    isApproved: z.boolean().optional()
  })
});

const approveUserSchema = z.object({
  body: z.object({
    isApproved: z.boolean()
  })
});

// Routes
router.get('/', authenticate, authorize(UserRole.ADMIN), validate(commonSchemas.pagination), asyncHandler(userController.getUsers));
router.get('/:id', authenticate, validate(commonSchemas.id), asyncHandler(userController.getUserById));
router.put('/:id', authenticate, authorize(UserRole.ADMIN), validate(commonSchemas.id), validate(updateUserSchema), asyncHandler(userController.updateUser));
router.patch('/:id/approve', authenticate, authorize(UserRole.ADMIN), validate(commonSchemas.id), validate(approveUserSchema), asyncHandler(userController.approveUser));
router.delete('/:id', authenticate, authorize(UserRole.ADMIN), validate(commonSchemas.id), asyncHandler(userController.deleteUser));

export default router;