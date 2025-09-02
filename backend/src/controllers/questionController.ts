import { Request, Response } from 'express';
import { AuthRequest, ApiResponse, CustomError } from '../types';
import { prisma } from '../server';
import { UserRole } from '@prisma/client';

interface Question {
  id: string;
  title: string;
  content: string;
  category: string;
  status: 'PENDING' | 'ANSWERED';
  submittedAt: string;
  submittedBy: {
    name: string;
    email: string;
  };
  answer?: string;
  answeredAt?: string;
  answeredBy?: {
    name: string;
    email: string;
  };
}

class QuestionController {
  async getQuestions(req: AuthRequest, res: Response) {
    const currentUser = req.user!;
    
    // Only admins can view all questions
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }

    // Mock data for now - will be replaced with real database queries
    const mockQuestions: Question[] = [
      {
        id: '1',
        title: 'AR-GE Teşviki Başvuru Süreci',
        content: 'AR-GE teşviki için başvuru yaparken hangi belgeleri hazırlamam gerekiyor?',
        category: 'AR-GE',
        status: 'PENDING',
        submittedAt: '2024-01-15T10:30:00Z',
        submittedBy: {
          name: 'Mehmet Özkan',
          email: 'mehmet@techcompany.com'
        }
      },
      {
        id: '2',
        title: 'İstihdam Teşviki Şartları',
        content: 'İstihdam teşvikinden yararlanmak için minimum çalışan sayısı var mı?',
        category: 'İstihdam',
        status: 'ANSWERED',
        submittedAt: '2024-01-14T14:20:00Z',
        submittedBy: {
          name: 'Fatma Yıldız',
          email: 'fatma@manufacturing.com'
        },
        answer: 'İstihdam teşvikinden yararlanmak için minimum 5 çalışan şartı bulunmaktadır.',
        answeredAt: '2024-01-14T16:45:00Z',
        answeredBy: {
          name: 'Admin User',
          email: 'admin@tesvik360.com'
        }
      }
    ];

    const response: ApiResponse = {
      success: true,
      data: mockQuestions,
      message: 'Questions retrieved successfully'
    };
    res.json(response);
  }

  async answerQuestion(req: AuthRequest, res: Response) {
    const currentUser = req.user!;
    const { id } = req.params;
    const { answer } = req.body;
    
    // Only admins can answer questions
    if (currentUser.role !== UserRole.ADMIN) {
      throw new CustomError('Access denied', 403);
    }

    if (!id) {
      throw new CustomError('Question ID is required', 400);
    }

    if (!answer || answer.trim() === '') {
      throw new CustomError('Answer is required', 400);
    }

    // Mock answer logic - will be replaced with real database operations
    console.log(`Answering question ${id} with: ${answer}`);

    const response: ApiResponse = {
      success: true,
      data: { 
        id, 
        status: 'ANSWERED',
        answer,
        answeredAt: new Date().toISOString(),
        answeredBy: {
          name: currentUser.firstName + ' ' + currentUser.lastName,
          email: currentUser.email
        }
      },
      message: 'Question answered successfully'
    };
    res.json(response);
  }
}

export const questionController = new QuestionController();