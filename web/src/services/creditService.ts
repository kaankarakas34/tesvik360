import { apiClient } from './apiClient';
import { API_ENDPOINTS } from '../config/api';

export interface Credit {
  id: string;
  companyId: string;
  amount: number;
  usedAmount: number;
  expiresAt: string;
  createdAt: string;
}

export interface CreditTransaction {
  id: string;
  companyId: string;
  type: 'PURCHASE' | 'USE' | 'REFUND' | 'BONUS';
  amount: number;
  description: string;
  createdAt: string;
}

export interface CreditBalance {
  credits: Credit[];
  totalCredits: number;
}

export interface CreditTransactionHistory {
  transactions: CreditTransaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface PurchaseCreditRequest {
  amount: number;
  paymentMethod: string;
}

export interface UseCreditRequest {
  amount: number;
  description: string;
}

class CreditService {
  async getCreditBalance(): Promise<CreditBalance> {
    const response = await apiClient.get(API_ENDPOINTS.COMPANY.CREDITS);
    return response.data;
  }

  async purchaseCredits(request: PurchaseCreditRequest): Promise<Credit> {
    const response = await apiClient.post(`${API_ENDPOINTS.COMPANY.CREDITS}/purchase`, request);
    return response.data;
  }

  async getCreditTransactions(page: number = 1, limit: number = 10): Promise<CreditTransactionHistory> {
    const response = await apiClient.get(`${API_ENDPOINTS.COMPANY.CREDITS}/transactions`, {
      params: { page, limit }
    });
    return response.data;
  }

  async useCredits(request: UseCreditRequest): Promise<void> {
    await apiClient.post(`${API_ENDPOINTS.COMPANY.CREDITS}/use`, request);
  }

  async getCreditStats(): Promise<{
    totalPurchased: number;
    totalUsed: number;
    totalRemaining: number;
    monthlyUsage: { month: string; amount: number }[];
  }> {
    const response = await apiClient.get(`${API_ENDPOINTS.COMPANY.CREDITS}/stats`);
    return response.data;
  }
}

export const creditService = new CreditService();