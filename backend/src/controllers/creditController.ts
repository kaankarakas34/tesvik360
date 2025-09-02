import { Request, Response } from 'express';
import { AuthRequest, ApiResponse } from '../types';
import { PrismaClient } from '@prisma/client';
import { CreditTransactionType } from '../types/shared';

const prisma = new PrismaClient();

class CreditController {
  async getCredits(req: AuthRequest, res: Response) {
    try {
      const companyId = req.user?.companyId;
      if (!companyId) {
        return res.status(400).json({
          success: false,
          message: 'Company ID is required'
        });
      }

      const credits = await prisma.credit.findMany({
        where: {
          companyId,
          expiresAt: {
            gt: new Date()
          }
        },
        orderBy: {
          expiresAt: 'asc'
        }
      });

      const totalCredits = credits.reduce((sum, credit) => sum + (credit.amount - credit.usedAmount), 0);

      const response: ApiResponse = {
        success: true,
        data: {
          credits,
          totalCredits
        }
      };
      res.json(response);
    } catch (error) {
      console.error('Error fetching credits:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  async purchaseCredits(req: AuthRequest, res: Response) {
    try {
      const { amount, paymentMethod } = req.body;
      const companyId = req.user?.companyId;

      if (!companyId || !amount || !paymentMethod) {
        return res.status(400).json({
          success: false,
          message: 'Company ID, amount, and payment method are required'
        });
      }

      if (amount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount must be greater than 0'
        });
      }

      // Simulate payment processing
      const paymentSuccess = await this.processPayment(amount, paymentMethod);
      
      if (!paymentSuccess) {
        return res.status(400).json({
          success: false,
          message: 'Payment failed'
        });
      }

      // Create credit record
      const expiresAt = new Date();
      expiresAt.setFullYear(expiresAt.getFullYear() + 1); // Credits expire in 1 year

      const credit = await prisma.credit.create({
        data: {
          companyId,
          amount,
          expiresAt
        }
      });

      // Create transaction record
      await prisma.creditTransaction.create({
        data: {
          companyId,
          type: CreditTransactionType.PURCHASE,
          amount,
          description: `Credit purchase - ${amount} credits`
        }
      });

      const response: ApiResponse = {
        success: true,
        data: { credit },
        message: 'Credits purchased successfully'
      };
      res.json(response);
    } catch (error) {
      console.error('Error purchasing credits:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  async getCreditTransactions(req: AuthRequest, res: Response) {
    try {
      const companyId = req.user?.companyId;
      if (!companyId) {
        return res.status(400).json({
          success: false,
          message: 'Company ID is required'
        });
      }

      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const skip = (page - 1) * limit;

      const transactions = await prisma.creditTransaction.findMany({
        where: { companyId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      });

      const total = await prisma.creditTransaction.count({
        where: { companyId }
      });

      const response: ApiResponse = {
        success: true,
        data: {
          transactions,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
          }
        }
      };
      res.json(response);
    } catch (error) {
      console.error('Error fetching credit transactions:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  async assignCredits(req: AuthRequest, res: Response) {
    try {
      const { userId, amount, description } = req.body;

      if (!userId || !amount) {
        return res.status(400).json({
          success: false,
          message: 'User ID and amount are required'
        });
      }

      if (amount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount must be greater than 0'
        });
      }

      // Get user and their company
      const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { company: true }
      });

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      if (!user.company) {
        return res.status(400).json({
          success: false,
          message: 'User must be associated with a company'
        });
      }

      // Create credit record
      const expiresAt = new Date();
      expiresAt.setFullYear(expiresAt.getFullYear() + 1); // Credits expire in 1 year

      const credit = await prisma.credit.create({
        data: {
          companyId: user.company.id,
          amount,
          expiresAt
        }
      });

      // Create transaction record
      await prisma.creditTransaction.create({
        data: {
          companyId: user.company.id,
          type: CreditTransactionType.PURCHASE,
          amount,
          description: description || `Admin assigned ${amount} credits to ${user.firstName} ${user.lastName}`
        }
      });

      const response: ApiResponse = {
        success: true,
        data: { credit },
        message: 'Credits assigned successfully'
      };
      res.json(response);
    } catch (error) {
      console.error('Error assigning credits:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  async useCredits(req: AuthRequest, res: Response) {
    try {
      const { amount, description } = req.body;
      const companyId = req.user?.companyId;

      if (!companyId || !amount) {
        return res.status(400).json({
          success: false,
          message: 'Company ID and amount are required'
        });
      }

      if (amount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'Amount must be greater than 0'
        });
      }

      // Get available credits
      const credits = await prisma.credit.findMany({
        where: {
          companyId,
          expiresAt: {
            gt: new Date()
          }
        },
        orderBy: {
          expiresAt: 'asc'
        }
      });

      const totalAvailable = credits.reduce((sum, credit) => sum + (credit.amount - credit.usedAmount), 0);

      if (totalAvailable < amount) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient credits'
        });
      }

      // Use credits (FIFO - First In, First Out)
      let remainingToUse = amount;
      const updates = [];

      for (const credit of credits) {
        if (remainingToUse <= 0) break;

        const available = credit.amount - credit.usedAmount;
        if (available > 0) {
          const toUse = Math.min(available, remainingToUse);
          updates.push(
            prisma.credit.update({
              where: { id: credit.id },
              data: {
                usedAmount: credit.usedAmount + toUse
              }
            })
          );
          remainingToUse -= toUse;
        }
      }

      // Execute all updates and create transaction
      await prisma.$transaction([
        ...updates,
        prisma.creditTransaction.create({
          data: {
            companyId,
            type: CreditTransactionType.USAGE,
            amount: -amount, // Negative for usage
            description: description || `Credit usage - ${amount} credits`
          }
        })
      ]);

      const response: ApiResponse = {
        success: true,
        data: { usedAmount: amount },
        message: 'Credits used successfully'
      };
      res.json(response);
    } catch (error) {
      console.error('Error using credits:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  private async processPayment(amount: number, paymentMethod: string): Promise<boolean> {
    // Simulate payment processing
    // In a real application, you would integrate with a payment provider like Stripe, PayPal, etc.
    console.log(`Processing payment: ${amount} credits via ${paymentMethod}`);
    
    // Simulate some processing time
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate 95% success rate
    return Math.random() > 0.05;
  }
}

export const creditController = new CreditController();