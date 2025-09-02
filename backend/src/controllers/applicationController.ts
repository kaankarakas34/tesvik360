import { Request, Response } from 'express';
import { AuthRequest, ApiResponse, CustomError } from '../types';
import { prisma } from '../server';
import { UserRole } from '@prisma/client';

interface Application {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  type: 'COMPANY' | 'CONSULTANT';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
  companyName?: string;
  expertise?: string;
}

class ApplicationController {
  async getApplications(req: AuthRequest, res: Response) {
    const currentUser = req.user!;
    
    // Only admins can view applications
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }

    // Mock data for now - will be replaced with real database queries
    const mockApplications: Application[] = [
      {
        id: '1',
        firstName: 'Ahmet',
        lastName: 'Yılmaz',
        email: 'ahmet@example.com',
        type: 'CONSULTANT',
        status: 'PENDING',
        submittedAt: '2024-01-15',
        expertise: 'AR-GE Uzmanı',
      },
      {
        id: '2',
        firstName: 'Ayşe',
        lastName: 'Demir',
        email: 'ayse@company.com',
        type: 'COMPANY',
        status: 'PENDING',
        submittedAt: '2024-01-14',
        companyName: 'Demir Teknoloji A.Ş.',
      },
    ];

    const response: ApiResponse = {
      success: true,
      data: mockApplications,
      message: 'Applications retrieved successfully'
    };
    res.json(response);
  }

  async approveApplication(req: AuthRequest, res: Response) {
    const currentUser = req.user!;
    const { id } = req.params;
    
    // Only admins can approve applications
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }

    if (!id) {
      throw new CustomError('Application ID is required', 400);
    }

    // Mock approval logic - will be replaced with real database operations
    console.log(`Approving application ${id}`);

    const response: ApiResponse = {
      success: true,
      data: { id, status: 'APPROVED' },
      message: 'Application approved successfully'
    };
    res.json(response);
  }

  async rejectApplication(req: AuthRequest, res: Response) {
    const currentUser = req.user!;
    const { id } = req.params;
    const { reason } = req.body;
    
    // Only admins can reject applications
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }

    if (!id) {
      throw new CustomError('Application ID is required', 400);
    }

    // Mock rejection logic - will be replaced with real database operations
    console.log(`Rejecting application ${id} with reason: ${reason}`);

    const response: ApiResponse = {
      success: true,
      data: { id, status: 'REJECTED', reason },
      message: 'Application rejected successfully'
    };
    res.json(response);
  }
}

export const applicationController = new ApplicationController();