import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: string;
  isActive: boolean;
  isApproved: boolean;
  createdAt: string;
  company?: {
    id: number;
    companyName: string;
    sector: string;
  };
  consultant?: {
    id: number;
    specialization: string;
    experience: number;
  };
}

interface Application {
  id: number;
  companyName: string;
  applicantName: string;
  incentiveType: string;
  status: string;
  submittedAt: string;
  amount?: number;
}

interface AdminStats {
  totalUsers: number;
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  totalIncentiveAmount: number;
  monthlyGrowth: {
    users: number;
    applications: number;
  };
}

interface AdminData {
  stats: AdminStats;
  users: User[];
  applications: Application[];
  loading: boolean;
  error: string | null;
}

const useAdminData = () => {
  const [data, setData] = useState<AdminData>({
    stats: {
      totalUsers: 0,
      totalApplications: 0,
      pendingApplications: 0,
      approvedApplications: 0,
      totalIncentiveAmount: 0,
      monthlyGrowth: {
        users: 0,
        applications: 0,
      },
    },
    users: [],
    applications: [],
    loading: true,
    error: null,
  });

  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchAdminStats = useCallback(async () => {
    try {
      // Admin istatistikleri için kullanıcı ve başvuru verilerini ayrı ayrı çekip hesaplayacağız
      const [usersResponse, applicationsResponse] = await Promise.all([
        axios.get('/api/v1/users'),
        axios.get('/api/v1/applications')
      ]);
      
      const users = usersResponse.data.data || usersResponse.data;
      const applications = applicationsResponse.data.data || applicationsResponse.data;
      
      // İstatistikleri hesapla
      const stats = {
        totalUsers: users.length,
        totalApplications: applications.length,
        pendingApplications: applications.filter((app: any) => app.status === 'PENDING').length,
        approvedApplications: applications.filter((app: any) => app.status === 'APPROVED').length,
        totalIncentiveAmount: applications
          .filter((app: any) => app.status === 'APPROVED')
          .reduce((sum: number, app: any) => sum + (app.amount || 0), 0),
        monthlyGrowth: {
          users: 0, // Bu değerler gerçek verilerle hesaplanabilir
          applications: 0
        }
      };
      
      return stats;
    } catch (error) {
      console.error('İstatistikler yüklenirken hata:', error);
      throw error;
    }
  }, []);

  const fetchUsers = useCallback(async () => {
    try {
      const response = await axios.get('/api/v1/users');
      console.log('Backend response:', response.data);
      // Backend PaginatedResponse döndürüyor, data field'ını kullanmalıyız
      return response.data.data || response.data;
    } catch (error) {
      console.error('Kullanıcılar yüklenirken hata:', error);
      throw error;
    }
  }, []);

  const fetchApplications = useCallback(async () => {
    try {
      const response = await axios.get('/api/v1/applications');
      return response.data;
    } catch (error) {
      console.error('Başvurular yüklenirken hata:', error);
      throw error;
    }
  }, []);

  const loadAllData = useCallback(async () => {
    setData(prev => ({ ...prev, loading: true, error: null }));
    
    try {
      const [stats, users, applications] = await Promise.all([
        fetchAdminStats(),
        fetchUsers(),
        fetchApplications(),
      ]);

      setData({
        stats,
        users,
        applications,
        loading: false,
        error: null,
      });
    } catch (error) {
      setData(prev => ({
        ...prev,
        loading: false,
        error: 'Veriler yüklenirken bir hata oluştu.',
      }));
    }
  }, [fetchAdminStats, fetchUsers, fetchApplications]);

  const refreshData = useCallback(() => {
    setRefreshTrigger(prev => prev + 1);
  }, []);

  const updateUserStatus = useCallback(async (userId: number, status: string) => {
    try {
      if (status === 'approved') {
        await axios.patch(`/api/v1/users/${userId}/approve`, { isApproved: true });
      } else {
        await axios.put(`/api/v1/users/${userId}`, { isActive: status === 'active' });
      }
      refreshData();
    } catch (error) {
      console.error('Kullanıcı durumu güncellenirken hata:', error);
      throw error;
    }
  }, [refreshData]);

  const updateApplicationStatus = useCallback(async (applicationId: number, status: string) => {
    try {
      if (status === 'approved') {
        await axios.put(`/api/v1/applications/${applicationId}/approve`);
      } else if (status === 'rejected') {
        await axios.put(`/api/v1/applications/${applicationId}/reject`);
      }
      refreshData();
    } catch (error) {
      console.error('Başvuru durumu güncellenirken hata:', error);
      throw error;
    }
  }, [refreshData]);

  const deleteUser = useCallback(async (userId: number) => {
    try {
      await axios.delete(`/api/v1/users/${userId}`);
      refreshData();
    } catch (error) {
      console.error('Kullanıcı silinirken hata:', error);
      throw error;
    }
  }, [refreshData]);

  const addCreditsToUser = useCallback(async (userId: number, amount: number) => {
    try {
      await axios.post(`/api/v1/credits`, { userId, amount });
      refreshData();
    } catch (error) {
      console.error('Kredi eklenirken hata:', error);
      throw error;
    }
  }, [refreshData]);

  useEffect(() => {
    loadAllData();
  }, [loadAllData, refreshTrigger]);

  return {
    ...data,
    refreshData,
    updateUserStatus,
    updateApplicationStatus,
    deleteUser,
    addCreditsToUser,
  };
};

export default useAdminData;
export type { User, Application, AdminStats, AdminData };