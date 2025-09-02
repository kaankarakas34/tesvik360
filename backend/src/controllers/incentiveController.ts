import { Request, Response } from 'express';
import { AuthRequest, ApiResponse, CustomError } from '../types';
import { prisma } from '../server';
import { UserRole } from '@prisma/client';

interface IncentiveApplication {
  id: string;
  title: string;
  description: string;
  category: 'AR-GE' | 'İSTİHDAM' | 'YATIRIM' | 'İHRACAT';
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
  submittedBy: {
    name: string;
    email: string;
    companyName: string;
  };
  requestedAmount: number;
  approvedAmount?: number;
  rejectionReason?: string;
  approvedAt?: string;
  approvedBy?: {
    name: string;
    email: string;
  };
}

class IncentiveController {
  async getIncentiveApplications(req: AuthRequest, res: Response) {
    const currentUser = req.user!;
    
    // Only admins can view incentive applications
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }

    // Mock data for now - will be replaced with real database queries
    const mockIncentiveApplications: IncentiveApplication[] = [
      {
        id: '1',
        title: 'AR-GE Projesi Teşvik Başvurusu',
        description: 'Yapay zeka tabanlı müşteri hizmetleri sistemi geliştirme projesi',
        category: 'AR-GE',
        status: 'PENDING',
        submittedAt: '2024-01-15T09:00:00Z',
        submittedBy: {
          name: 'Mehmet Özkan',
          email: 'mehmet@techcompany.com',
          companyName: 'Tech Company A.Ş.'
        },
        requestedAmount: 500000
      },
      {
        id: '2',
        title: 'İstihdam Teşviki Başvurusu',
        description: '20 yeni mühendis istihdamı için teşvik başvurusu',
        category: 'İSTİHDAM',
        status: 'APPROVED',
        submittedAt: '2024-01-10T14:30:00Z',
        submittedBy: {
          name: 'Ayşe Demir',
          email: 'ayse@manufacturing.com',
          companyName: 'Demir Üretim A.Ş.'
        },
        requestedAmount: 300000,
        approvedAmount: 250000,
        approvedAt: '2024-01-12T16:45:00Z',
        approvedBy: {
          name: 'Admin User',
          email: 'admin@tesvik360.com'
        }
      },
      {
        id: '3',
        title: 'Yatırım Teşviki Başvurusu',
        description: 'Yeni fabrika kurulumu için yatırım teşviki',
        category: 'YATIRIM',
        status: 'REJECTED',
        submittedAt: '2024-01-08T11:15:00Z',
        submittedBy: {
          name: 'Ali Kaya',
          email: 'ali@construction.com',
          companyName: 'Kaya İnşaat A.Ş.'
        },
        requestedAmount: 1000000,
        rejectionReason: 'Proje kriterleri karşılanmıyor'
      }
    ];

    const response: ApiResponse = {
      success: true,
      data: mockIncentiveApplications,
      message: 'Incentive applications retrieved successfully'
    };
    res.json(response);
  }

  async approveIncentiveApplication(req: AuthRequest, res: Response) {
    const currentUser = req.user!;
    const { id } = req.params;
    const { approvedAmount, notes } = req.body;
    
    // Only admins can approve incentive applications
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }

    if (!id) {
      throw new CustomError('Incentive application ID is required', 400);
    }

    if (!approvedAmount || approvedAmount <= 0) {
      throw new CustomError('Valid approved amount is required', 400);
    }

    // Mock approval logic - will be replaced with real database operations
    console.log(`Approving incentive application ${id} with amount: ${approvedAmount}`);

    const response: ApiResponse = {
      success: true,
      data: { 
        id, 
        status: 'APPROVED',
        approvedAmount,
        notes,
        approvedAt: new Date().toISOString(),
        approvedBy: {
          name: currentUser.firstName + ' ' + currentUser.lastName,
          email: currentUser.email
        }
      },
      message: 'Incentive application approved successfully'
    };
    res.json(response);
  }

  async rejectIncentiveApplication(req: AuthRequest, res: Response) {
    const currentUser = req.user!;
    const { id } = req.params;
    const { reason } = req.body;
    
    // Only admins can reject incentive applications
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }

    if (!id) {
      throw new CustomError('Incentive application ID is required', 400);
    }

    if (!reason || reason.trim() === '') {
      throw new CustomError('Rejection reason is required', 400);
    }

    // Mock rejection logic - will be replaced with real database operations
    console.log(`Rejecting incentive application ${id} with reason: ${reason}`);

    const response: ApiResponse = {
      success: true,
      data: { 
        id, 
        status: 'REJECTED',
        rejectionReason: reason,
        rejectedAt: new Date().toISOString(),
        rejectedBy: {
          name: currentUser.firstName + ' ' + currentUser.lastName,
          email: currentUser.email
        }
      },
      message: 'Incentive application rejected successfully'
    };
    res.json(response);
  }
}

export const incentiveController = new IncentiveController();