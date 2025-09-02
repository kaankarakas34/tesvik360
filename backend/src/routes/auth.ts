import { Router } from 'express';
import { z } from 'zod';
import { authController } from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validation';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// Validation schemas
const registerCompanySchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    phone: z.string().optional(),
    companyName: z.string().min(1, 'Company name is required'),
    taxNumber: z.string().min(1, 'Tax number is required'),
    address: z.string().min(1, 'Address is required'),
    sector: z.string().min(1, 'Sector is required'),
    employeeCount: z.number().min(1, 'Employee count must be at least 1')
  })
});

const registerConsultantSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    firstName: z.string().min(1, 'First name is required'),
    lastName: z.string().min(1, 'Last name is required'),
    phone: z.string().optional(),
    experience: z.number().min(0, 'Experience cannot be negative'),
    specialization: z.array(z.string()).min(1, 'At least one specialization is required'),
    coverLetter: z.string().optional()
  })
});

const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email format'),
    password: z.string().min(1, 'Password is required')
  })
});

const refreshTokenSchema = z.object({
  body: z.object({
    refreshToken: z.string().min(1, 'Refresh token is required')
  })
});

// Routes
router.post('/register/company', validate(registerCompanySchema), asyncHandler(authController.registerCompany));
router.post('/register/consultant', validate(registerConsultantSchema), asyncHandler(authController.registerConsultant));
router.post('/login', validate(loginSchema), asyncHandler(authController.login));
router.post('/refresh-token', validate(refreshTokenSchema), asyncHandler(authController.refreshToken));
router.post('/logout', authenticate, asyncHandler(authController.logout));
router.get('/me', authenticate, asyncHandler(authController.getMe));

export default router;