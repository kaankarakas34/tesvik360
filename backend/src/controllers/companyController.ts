import { Request, Response } from 'express';
import { prisma } from '../server';
import { CustomError, ApiResponse, AuthRequest } from '../types';
import { UserRole } from '@prisma/client';

class CompanyController {
  async getCompanies(req: AuthRequest, res: Response) {
    const currentUser = req.user!;
    
    // Only admins can view all companies
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }
    
    const companies = await prisma.company.findMany({
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            isActive: true
          }
        }
      }
    });

    // Mock data fallback if no companies found
    let finalCompanies = companies;
    
    if (companies.length === 0) {
      const mockCompanies = [
        {
          id: '660e8400-e29b-41d4-a716-446655440001',
          userId: '550e8400-e29b-41d4-a716-446655440002',
          companyName: 'Test Şirketi A.Ş.',
          taxNumber: '1234567890',
          address: 'İstanbul, Türkiye',
          sector: 'Teknoloji',
          employeeCount: 50,
          isApproved: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          approvedAt: new Date(),
          approvedBy: '550e8400-e29b-41d4-a716-446655440001',
          user: {
            id: '550e8400-e29b-41d4-a716-446655440002',
            email: 'company@test.com',
            firstName: 'Şirket',
            lastName: 'Kullanıcısı',
            isActive: true
          }
        },
        {
          id: '660e8400-e29b-41d4-a716-446655440002',
          userId: '550e8400-e29b-41d4-a716-446655440004',
          companyName: 'Demo İnşaat Ltd.',
          taxNumber: '0987654321',
          address: 'Ankara, Türkiye',
          sector: 'İnşaat',
          employeeCount: 25,
          isApproved: false,
          createdAt: new Date(),
          updatedAt: new Date(),
          approvedAt: null,
          approvedBy: null,
          user: {
            id: '550e8400-e29b-41d4-a716-446655440004',
            email: 'demo@test.com',
            firstName: 'Demo',
            lastName: 'Kullanıcı',
            isActive: false
          }
        },
        {
          id: '660e8400-e29b-41d4-a716-446655440003',
          userId: '550e8400-e29b-41d4-a716-446655440005',
          companyName: 'Yenilik Yazılım A.Ş.',
          taxNumber: '5555666677',
          address: 'İzmir, Türkiye',
          sector: 'Yazılım',
          employeeCount: 15,
          isApproved: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          approvedAt: new Date(),
          approvedBy: '550e8400-e29b-41d4-a716-446655440001',
          user: {
            id: '550e8400-e29b-41d4-a716-446655440005',
            email: 'info@yenilik.com',
            firstName: 'Yenilik',
            lastName: 'Yöneticisi',
            isActive: true
          }
        }
      ];
      
      finalCompanies = mockCompanies;
    }

    res.json({ success: true, data: { companies: finalCompanies } });
  }

  async getCompanyById(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const currentUser = req.user!;
    
    const company = await prisma.company.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            isActive: true
          }
        }
      }
    });

    if (!company) {
      throw new CustomError('Company not found', 404);
    }

    // Company users can only view their own company
    if (currentUser.role === UserRole.COMPANY && company.userId !== currentUser.id) {
      throw new CustomError('Access denied', 403);
    }

    res.json({ success: true, data: { company } });
  }

  // Update company
  async updateCompany(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { companyName, taxNumber, address, sector, employeeCount, isApproved } = req.body;
    const currentUser = req.user!;

    const company = await prisma.company.findUnique({ where: { id } });
    if (!company) {
      throw new CustomError('Company not found', 404);
    }

    // Company users can only update their own company
    if (currentUser.role === UserRole.COMPANY && company.userId !== currentUser.id) {
      throw new CustomError('Access denied', 403);
    }

    // Only admins can change isApproved status
    const updateData: any = { companyName, taxNumber, address, sector, employeeCount };
    if (currentUser.role === UserRole.ADMIN) {
      updateData.isApproved = isApproved;
    }

    const updatedCompany = await prisma.company.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
            isActive: true
          }
        }
      }
    });

    const response: ApiResponse = {
      success: true,
      message: 'Company updated successfully',
      data: { company: updatedCompany }
    };

    res.json(response);
  }

  // Delete company
  async deleteCompany(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const currentUser = req.user!;

    const company = await prisma.company.findUnique({ where: { id } });
    if (!company) {
      throw new CustomError('Company not found', 404);
    }

    // Only admins can delete companies
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }

    // Delete company and associated user in transaction
    await prisma.$transaction(async (tx: any) => {
      await tx.company.delete({ where: { id } });
      await tx.user.delete({ where: { id: company.userId } });
    });

    const response: ApiResponse = {
      success: true,
      message: 'Company deleted successfully'
    };

    res.json(response);
  }
}

export const companyController = new CompanyController();