import { Request, Response } from 'express';
import { prisma } from '../server';
import { CustomError, ApiResponse, AuthRequest, PaginatedResponse } from '../types';
import { UserRole } from '@prisma/client';

class UserController {
  // Get all users (Admin only)
  async getUsers(req: AuthRequest, res: Response) {
    const { page = 1, limit = 10, search } = req.query as any;
    const skip = (page - 1) * limit;

    const where = search ? {
      OR: [
        { firstName: { contains: search, mode: 'insensitive' as const } },
        { lastName: { contains: search, mode: 'insensitive' as const } },
        { email: { contains: search, mode: 'insensitive' as const } }
      ]
    } : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        include: {
          company: {
            select: {
              id: true,
              companyName: true,
              sector: true
            }
          },
          consultant: {
            select: {
              id: true,
              specialization: true,
              experience: true
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.user.count({ where })
    ]);

    // Mock data fallback if no users found
    let finalUsers: any[] = users;
    let finalTotal = total;

    if (users.length === 0 && !search) {
      const mockUsers = [
        {
          id: '550e8400-e29b-41d4-a716-446655440001',
          email: 'admin@test.com',
          firstName: 'Admin',
          lastName: 'User',
          phone: '+90 555 123 45 67',
          role: 'ADMIN' as UserRole,
          isActive: true,
          isApproved: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          company: null,
          consultant: null
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440002',
          email: 'company@test.com',
          firstName: 'Şirket',
          lastName: 'Kullanıcısı',
          phone: '+90 555 987 65 43',
          role: 'COMPANY' as UserRole,
          isActive: true,
          isApproved: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          company: {
            id: '660e8400-e29b-41d4-a716-446655440001',
            companyName: 'Test Şirketi A.Ş.',
            sector: 'Teknoloji'
          },
          consultant: null
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440003',
          email: 'consultant@test.com',
          firstName: 'Danışman',
          lastName: 'Test',
          phone: '+90 555 111 22 33',
          role: 'CONSULTANT' as UserRole,
          isActive: true,
          isApproved: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          company: null,
          consultant: {
            id: '770e8400-e29b-41d4-a716-446655440001',
            specialization: ['Teşvik Danışmanlığı'],
            experience: 5
          }
        },
        {
          id: '550e8400-e29b-41d4-a716-446655440004',
          email: 'demo@test.com',
          firstName: 'Demo',
          lastName: 'Kullanıcı',
          phone: '+90 555 444 55 66',
          role: 'COMPANY' as UserRole,
          isActive: false,
          isApproved: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          company: {
            id: '660e8400-e29b-41d4-a716-446655440002',
            companyName: 'Demo İnşaat Ltd.',
            sector: 'İnşaat'
          },
          consultant: null
        }
      ];

      // Apply pagination to mock data
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      finalUsers = mockUsers.slice(startIndex, endIndex);
      finalTotal = mockUsers.length;
    }

    const response: PaginatedResponse = {
      data: finalUsers,
      total: finalTotal,
      page,
      limit,
      totalPages: Math.ceil(finalTotal / limit)
    };

    res.json({ success: true, ...response });
  }

  // Get user by ID
  async getUserById(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const currentUser = req.user!;
    
    // Non-admin users can only view their own profile
    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== id) {
      throw new CustomError('Access denied', 403);
    }
    
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        company: true,
        consultant: true
      }
    });

    if (!user) {
      throw new CustomError('User not found', 404);
    }

    res.json({ success: true, data: { user } });
  }

  // Update user
  async updateUser(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { firstName, lastName, phone, isActive } = req.body;
    const currentUser = req.user!;

    // Non-admin users can only update their own profile
    if (currentUser.role !== UserRole.ADMIN && currentUser.id !== id) {
      throw new CustomError('Access denied', 403);
    }

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    // Non-admin users cannot change isActive status
    const updateData: any = { firstName, lastName, phone };
    if (currentUser.role === UserRole.ADMIN) {
      updateData.isActive = isActive;
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        company: true,
        consultant: true
      }
    });

    const response: ApiResponse = {
      success: true,
      message: 'User updated successfully',
      data: { user: updatedUser }
    };

    res.json(response);
  }

  // Approve user
  async approveUser(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { isApproved } = req.body;
    const currentUser = req.user!;

    // Only admin can approve users
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }

    const user = await prisma.user.findUnique({ 
      where: { id },
      include: {
        company: true,
        consultant: true
      }
    });
    
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    // Update user and associated company/consultant approval status in transaction
    const result = await prisma.$transaction(async (tx: any) => {
      const updatedUser = await tx.user.update({
        where: { id },
        data: { 
          isApproved,
          updatedAt: new Date()
        },
        include: {
          company: true,
          consultant: true
        }
      });

      if (user.company) {
        await tx.company.update({
          where: { userId: id },
          data: { 
            isApproved,
            approvedAt: isApproved ? new Date() : null,
            approvedBy: isApproved ? currentUser.id : null
          }
        });
      }

      if (user.consultant) {
        await tx.consultant.update({
          where: { userId: id },
          data: { 
            isApproved,
            approvedAt: isApproved ? new Date() : null,
            approvedBy: isApproved ? currentUser.id : null
          }
        });
      }

      return updatedUser;
    });

    const response: ApiResponse = {
      success: true,
      message: `User ${isApproved ? 'approved' : 'rejected'} successfully`,
      data: { user: result }
    };

    res.json(response);
  }

  // Delete user
  async deleteUser(req: Request, res: Response) {
    const { id } = req.params;

    const user = await prisma.user.findUnique({ 
      where: { id },
      include: {
        company: true,
        consultant: true
      }
    });
    
    if (!user) {
      throw new CustomError('User not found', 404);
    }

    // Delete user and associated company/consultant in transaction
    await prisma.$transaction(async (tx: any) => {
      if (user.company) {
        await tx.company.delete({ where: { userId: id } });
      }
      if (user.consultant) {
        await tx.consultant.delete({ where: { userId: id } });
      }
      await tx.user.delete({ where: { id } });
    });

    const response: ApiResponse = {
      success: true,
      message: 'User deleted successfully'
    };

    res.json(response);
  }
}

export const userController = new UserController();