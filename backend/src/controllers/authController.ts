import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../server';
import { CustomError, ApiResponse, AuthRequest } from '../types';
import { UserRole } from '@prisma/client';

class AuthController {
  // Register company
  async registerCompany(req: Request, res: Response) {
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      companyName,
      taxNumber,
      address,
      sector,
      employeeCount
    } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      throw new CustomError('User already exists', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user and company in transaction
    const result = await prisma.$transaction(async (tx: any) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          firstName,
          lastName,
          phone,
          role: UserRole.COMPANY,
          isActive: true,
          isApproved: false
        }
      });

      const company = await tx.company.create({
        data: {
          userId: user.id,
          companyName,
          taxNumber,
          address,
          sector,
          employeeCount,
          isApproved: false
        }
      });

      return { user, company };
    });

    const response: ApiResponse = {
      success: true,
      message: 'Company registered successfully. Waiting for approval.',
      data: {
        user: {
          id: result.user.id,
          email: result.user.email,
          firstName: result.user.firstName,
          lastName: result.user.lastName,
          role: result.user.role
        },
        company: {
          id: result.company.id,
          companyName: result.company.companyName,
          isApproved: result.company.isApproved
        }
      }
    };

    res.status(201).json(response);
  }

  // Register consultant
  async registerConsultant(req: Request, res: Response) {
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      experience,
      specialization,
      coverLetter
    } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      throw new CustomError('User already exists', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user and consultant in transaction
    const result = await prisma.$transaction(async (tx: any) => {
      const user = await tx.user.create({
        data: {
          email,
          password: hashedPassword,
          firstName,
          lastName,
          phone,
          role: UserRole.CONSULTANT,
          isActive: true,
          isApproved: false
        }
      });

      const consultant = await tx.consultant.create({
        data: {
          userId: user.id,
          email,
          experience,
          specialization,
          coverLetter,
          isApproved: false
        }
      });

      return { user, consultant };
    });

    const response: ApiResponse = {
      success: true,
      message: 'Consultant registered successfully. Waiting for approval.',
      data: {
        user: {
          id: result.user.id,
          email: result.user.email,
          firstName: result.user.firstName,
          lastName: result.user.lastName,
          role: result.user.role
        },
        consultant: {
          id: result.consultant.id,
          experience: result.consultant.experience,
          specialization: result.consultant.specialization,
          isApproved: result.consultant.isApproved
        }
      }
    };

    res.status(201).json(response);
  }

  // Login
  async login(req: Request, res: Response) {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        password: true,
        role: true,
        isActive: true,
        isApproved: true,
        firstName: true,
        lastName: true
      }
    });

    if (!user) {
      throw new CustomError('Invalid credentials', 401);
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new CustomError('Invalid credentials', 401);
    }

    // Check if user is active
    if (!user.isActive) {
      throw new CustomError('Account is deactivated', 401);
    }

    // Generate tokens with role-based expiration
    const getTokenExpiration = (role: UserRole) => {
      switch (role) {
        case UserRole.ADMIN:
          return '12h'; // Admin: 12 hours
        default:
          return '4h'; // Normal users: 4 hours
      }
    };

    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: getTokenExpiration(user.role) }
    );

    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET!,
      { expiresIn: '90d' } // 3 months
    );

    const response: ApiResponse = {
      success: true,
      message: 'Login successful',
      data: {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          isApproved: user.isApproved
        },
        accessToken,
        refreshToken
      }
    };

    res.json(response);
  }

  // Refresh token
  async refreshToken(req: Request, res: Response) {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new CustomError('Refresh token required', 401);
    }

    try {
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as any;
      
      const user = await prisma.user.findUnique({
        where: { id: decoded.userId },
        select: {
          id: true,
          email: true,
          role: true,
          isActive: true
        }
      });

      if (!user || !user.isActive) {
        throw new CustomError('Invalid refresh token', 401);
      }

      // Generate new access token with role-based expiration
      const getTokenExpiration = (role: UserRole) => {
        switch (role) {
          case UserRole.ADMIN:
            return '12h'; // Admin: 12 hours
          default:
            return '4h'; // Normal users: 4 hours
        }
      };

      const accessToken = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET!,
        { expiresIn: getTokenExpiration(user.role) }
      );

      const response: ApiResponse = {
        success: true,
        message: 'Token refreshed successfully',
        data: { accessToken }
      };

      res.json(response);
    } catch (error) {
      throw new CustomError('Invalid refresh token', 401);
    }
  }

  // Logout
  async logout(req: AuthRequest, res: Response) {
    // In a real application, you would blacklist the token or store it in a blacklist table
    // For now, we'll just return a success message
    const response: ApiResponse = {
      success: true,
      message: 'Logged out successfully',
      data: null
    };

    res.json(response);
  }

  // Get current user
  async getMe(req: AuthRequest, res: Response) {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: {
        company: true,
        consultant: true
      }
    });

    const response: ApiResponse = {
      success: true,
      message: 'User retrieved successfully',
      data: { user }
    };

    res.json(response);
  }
}

export const authController = new AuthController();