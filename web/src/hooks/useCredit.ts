import { useState, useEffect } from 'react';
import { creditService, Credit, CreditTransaction, CreditBalance } from '../services/creditService';

export const useCredit = () => {
  const [creditBalance, setCreditBalance] = useState<CreditBalance | null>(null);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCreditBalance = async () => {
    try {
      setLoading(true);
      setError(null);
      const balance = await creditService.getCreditBalance();
      setCreditBalance(balance);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Kredi bakiyesi alınırken hata oluştu';
      setError(errorMessage);
      console.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async (page: number = 1, limit: number = 10) => {
    try {
      setLoading(true);
      setError(null);
      const history = await creditService.getCreditTransactions(page, limit);
      setTransactions(history.transactions);
      return history;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Kredi geçmişi alınırken hata oluştu';
      setError(errorMessage);
      console.error(errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const purchaseCredits = async (amount: number, paymentMethod: string) => {
    try {
      setLoading(true);
      setError(null);
      await creditService.purchaseCredits({ amount, paymentMethod });
      console.log(`${amount} kredi başarıyla satın alındı`);
      await fetchCreditBalance(); // Refresh balance
      await fetchTransactions(); // Refresh transactions
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Kredi satın alınırken hata oluştu';
      setError(errorMessage);
      console.error(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const useCredits = async (amount: number, description: string) => {
    try {
      setLoading(true);
      setError(null);
      await creditService.useCredits({ amount, description });
      console.log(`${amount} kredi başarıyla kullanıldı`);
      await fetchCreditBalance(); // Refresh balance
      await fetchTransactions(); // Refresh transactions
      return true;
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || 'Kredi kullanılırken hata oluştu';
      setError(errorMessage);
      console.error(errorMessage);
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCreditBalance();
    fetchTransactions();
  }, []);

  return {
    creditBalance,
    transactions,
    loading,
    error,
    fetchCreditBalance,
    fetchTransactions,
    purchaseCredits,
    useCredits,
    totalCredits: creditBalance?.totalCredits || 0,
    availableCredits: creditBalance?.credits || []
  };
};