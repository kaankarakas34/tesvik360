import { Request, Response } from 'express';
import { prisma } from '../server';
import { CustomError, ApiResponse, AuthRequest } from '../types';
import { UserRole } from '@prisma/client';

class ConsultantController {
  async getConsultants(req: AuthRequest, res: Response) {
    const currentUser = req.user!;
    
    // Only admins can view all consultants
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }
    
    const consultants = await prisma.consultant.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            isActive: true
          }
        }
      }
    });

    res.json({ success: true, data: { consultants } });
  }

  async getConsultantById(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const currentUser = req.user!;
    
    const consultant = await prisma.consultant.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            isActive: true
          }
        }
      }
    });

    if (!consultant) {
      throw new CustomError('Consultant not found', 404);
    }

    // Consultant users can only view their own profile
    if (currentUser.role === UserRole.CONSULTANT && consultant.userId !== currentUser.id) {
      throw new CustomError('Access denied', 403);
    }

    res.json({ success: true, data: { consultant } });
  }

  // Update consultant
  async updateConsultant(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { experience, specialization, coverLetter, isApproved } = req.body;
    const currentUser = req.user!;

    const consultant = await prisma.consultant.findUnique({ where: { id } });
    if (!consultant) {
      throw new CustomError('Consultant not found', 404);
    }

    // Consultant users can only update their own profile
    if (currentUser.role === UserRole.CONSULTANT && consultant.userId !== currentUser.id) {
      throw new CustomError('Access denied', 403);
    }

    // Only admins can change isApproved status
    const updateData: any = { experience, specialization, coverLetter };
    if (currentUser.role === UserRole.ADMIN) {
      updateData.isApproved = isApproved;
    }

    const updatedConsultant = await prisma.consultant.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            phone: true,
            isActive: true
          }
        }
      }
    });

    const response: ApiResponse = {
      success: true,
      message: 'Consultant updated successfully',
      data: { consultant: updatedConsultant }
    };

    res.json(response);
  }

  // Delete consultant
  async deleteConsultant(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const currentUser = req.user!;

    const consultant = await prisma.consultant.findUnique({ where: { id } });
    if (!consultant) {
      throw new CustomError('Consultant not found', 404);
    }

    // Only admins can delete consultants
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }

    // Delete consultant and associated user in transaction
    await prisma.$transaction(async (tx: any) => {
      await tx.consultant.delete({ where: { id } });
      await tx.user.delete({ where: { id: consultant.userId } });
    });

    const response: ApiResponse = {
      success: true,
      message: 'Consultant deleted successfully'
    };

    res.json(response);
  }
}

export const consultantController = new ConsultantController();