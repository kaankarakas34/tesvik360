import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Tabs,
  Tab,
  Alert,
  CircularProgress,
  Paper
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Assignment as AssignmentIcon,
  TrendingUp as TrendingUpIcon,
  PersonAdd as PersonAddIcon,
  AttachMoney as AttachMoneyIcon,
  CheckCircle as CheckCircleIcon,
  Business as BusinessIcon,
  Gavel as GavelIcon,
  Chat as ChatIcon,
  Analytics as AnalyticsIcon
} from '@mui/icons-material';


// Custom components
import StatCard from '../components/admin/StatCard';
import QuickActionCard from '../components/admin/QuickActionCard';
import UserManagement from '../components/admin/UserManagement';
import ApplicationManagement from '../components/admin/ApplicationManagement';
import CRMManagement from '../components/admin/CRMManagement';
import TicketSystem from '../components/admin/TicketSystem';
import RegulationManagement from '../components/admin/RegulationManagement';
import IncentiveManagement from '../components/admin/IncentiveManagement';
import ChatManagement from '../components/admin/ChatManagement';
import DetailedViewPanel from '../components/admin/DetailedViewPanel';

// Custom hook
import useAdminData from '../hooks/useAdminData';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`admin-tabpanel-${index}`}
      aria-labelledby={`admin-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ py: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `admin-tab-${index}`,
    'aria-controls': `admin-tabpanel-${index}`,
  };
}

const AdminDashboard: React.FC = () => {
  const [currentTab, setCurrentTab] = useState(0);
  
  const {
    stats,
    users,
    applications,
    loading,
    error,
    refreshData,
    updateUserStatus,
    updateApplicationStatus,
    deleteUser,
    addCreditsToUser
  } = useAdminData();

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleUserStatusUpdate = async (userId: number, status: string) => {
    try {
      await updateUserStatus(userId, status);
      console.log('Kullanıcı durumu başarıyla güncellendi');
    } catch (error) {
      console.error('Kullanıcı durumu güncellenirken hata oluştu');
      throw error;
    }
  };

  const handleApplicationStatusUpdate = async (applicationId: number, status: string) => {
    try {
      await updateApplicationStatus(applicationId, status);
      console.log('Başvuru durumu başarıyla güncellendi');
    } catch (error) {
      console.error('Başvuru durumu güncellenirken hata oluştu');
      throw error;
    }
  };

  const handleUserDelete = async (userId: number) => {
    try {
      await deleteUser(userId);
      console.log('Kullanıcı başarıyla silindi');
    } catch (error) {
      console.error('Kullanıcı silinirken hata oluştu');
      throw error;
    }
  };

  const handleAddCredits = async (userId: number, amount: number) => {
    try {
      await addCreditsToUser(userId, amount);
      console.log('Kredi başarıyla eklendi');
    } catch (error) {
      console.error('Kredi eklenirken hata oluştu');
      throw error;
    }
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'refresh':
        refreshData();
        console.log('Veriler yenileniyor...');
        break;
      case 'export':
        console.log('Dışa aktarma özelliği yakında eklenecek');
        break;
      case 'backup':
        console.log('Yedekleme özelliği yakında eklenecek');
        break;
      default:
        break;
    }
  };

  if (loading && users.length === 0) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Admin Paneli
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Sistem yönetimi ve kullanıcı işlemleri
        </Typography>
      </Box>

      {/* Error Alert */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={currentTab}
          onChange={handleTabChange}
          aria-label="admin dashboard tabs"
          variant="fullWidth"
        >
          <Tab
            icon={<DashboardIcon />}
            label="Genel Bakış"
            {...a11yProps(0)}
          />
          <Tab
            icon={<PeopleIcon />}
            label="Kullanıcı Yönetimi"
            {...a11yProps(1)}
          />
          <Tab
            icon={<AssignmentIcon />}
            label="Başvuru Yönetimi"
            {...a11yProps(2)}
          />
          <Tab
            icon={<BusinessIcon />}
            label="CRM"
            {...a11yProps(3)}
          />
          <Tab
            icon={<AssignmentIcon />}
            label="Ticket Sistemi"
            {...a11yProps(4)}
          />
          <Tab
            icon={<GavelIcon />}
            label="Mevzuat Yönetimi"
            {...a11yProps(5)}
          />
          <Tab
            icon={<TrendingUpIcon />}
            label="Teşvik Yönetimi"
            {...a11yProps(6)}
          />
          <Tab
             icon={<ChatIcon />}
             label="Sohbet Yönetimi"
             {...a11yProps(7)}
           />
           <Tab
             icon={<AnalyticsIcon />}
             label="Detaylı Görüntüleme"
             {...a11yProps(8)}
           />
        </Tabs>
      </Paper>

      {/* Tab Panels */}
      <TabPanel value={currentTab} index={0}>
        {/* Statistics Cards */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, gap: 3, mb: 4 }}>
            <StatCard
              title="Toplam Kullanıcı"
              value={stats.totalUsers}
              icon={<PeopleIcon />}
              color="#1976d2"
              trend={{
                value: stats.monthlyGrowth.users,
                isPositive: stats.monthlyGrowth.users > 0
              }}
            />
            <StatCard
              title="Toplam Başvuru"
              value={stats.totalApplications}
              icon={<AssignmentIcon />}
              color="#388e3c"
              trend={{
                value: stats.monthlyGrowth.applications,
                isPositive: stats.monthlyGrowth.applications > 0
              }}
            />
            <StatCard
              title="Bekleyen Başvuru"
              value={stats.pendingApplications}
              icon={<TrendingUpIcon />}
              color="#f57c00"
            />
            <StatCard
              title="Onaylanan Başvuru"
              value={stats.approvedApplications}
              icon={<CheckCircleIcon />}
              color="#388e3c"
            />
        </Box>

        {/* Quick Actions */}
        <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
          Hızlı İşlemler
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr' }, gap: 3 }}>
            <QuickActionCard
              title="Verileri Yenile"
              description="Tüm istatistikleri ve verileri yeniden yükle"
              icon={<TrendingUpIcon />}
              buttonText="Yenile"
              onAction={() => handleQuickAction('refresh')}
              color="#1976d2"
            />
            <QuickActionCard
              title="Rapor Dışa Aktar"
              description="Kullanıcı ve başvuru raporlarını Excel formatında indir"
              icon={<PersonAddIcon />}
              buttonText="Dışa Aktar"
              onAction={() => handleQuickAction('export')}
              color="#388e3c"
            />
            <QuickActionCard
              title="Sistem Yedeği"
              description="Veritabanının yedeğini al"
              icon={<AttachMoneyIcon />}
              buttonText="Yedekle"
              onAction={() => handleQuickAction('backup')}
              color="#f57c00"
            />
        </Box>
      </TabPanel>

      <TabPanel value={currentTab} index={1}>
        <UserManagement
          users={users}
          userApplications={applications}
          loading={loading}
          onUpdateUserStatus={handleUserStatusUpdate}
          onDeleteUser={handleUserDelete}
          onAddCredits={handleAddCredits}
          onUpdateApplicationStatus={handleApplicationStatusUpdate}
        />
      </TabPanel>

      <TabPanel value={currentTab} index={2}>
        <ApplicationManagement
          applications={applications}
          loading={loading}
          onUpdateApplicationStatus={handleApplicationStatusUpdate}
        />
      </TabPanel>

      <TabPanel value={currentTab} index={3}>
        <CRMManagement />
      </TabPanel>

      <TabPanel value={currentTab} index={4}>
        <TicketSystem userRole="admin" currentUser="Admin Kullanıcı" />
      </TabPanel>

      <TabPanel value={currentTab} index={5}>
          <RegulationManagement />
        </TabPanel>
        <TabPanel value={currentTab} index={6}>
          <IncentiveManagement />
        </TabPanel>
        <TabPanel value={currentTab} index={7}>
           <ChatManagement />
         </TabPanel>
         <TabPanel value={currentTab} index={8}>
           <DetailedViewPanel />
         </TabPanel>
    </Container>
  );
};

export default AdminDashboard;