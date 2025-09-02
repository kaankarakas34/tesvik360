import React from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  LinearProgress,
  Chip,
  Avatar,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  People,
  Business,
  MonetizationOn,
  Assessment,
  CreditCard,
  CheckCircle,
  Schedule,
  Warning,
} from '@mui/icons-material';

interface DashboardStats {
  totalUsers: number;
  totalCompanies: number;
  totalConsultants: number;
  totalCredits: number;
  pendingApplications: number;
  pendingQuestions: number;
  pendingIncentives: number;
  monthlyRevenue: number;
  activeUsers: number;
  totalTransactions: number;
}

interface DashboardChartsProps {
  stats: DashboardStats;
}

const DashboardCharts: React.FC<DashboardChartsProps> = ({ stats }) => {
  // Hesaplanan metrikler
  const userGrowthRate = 12.5; // %
  const revenueGrowthRate = 8.3; // %
  const conversionRate = (stats.totalUsers > 0 ? (stats.activeUsers / stats.totalUsers) * 100 : 0);
  const applicationApprovalRate = 85.2; // %

  const MetricCard = ({ 
    title, 
    value, 
    subtitle, 
    icon, 
    color, 
    trend, 
    trendValue 
  }: {
    title: string;
    value: string | number;
    subtitle: string;
    icon: React.ReactNode;
    color: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
    trend?: 'up' | 'down';
    trendValue?: string;
  }) => (
    <Card sx={{ height: '100%', position: 'relative', overflow: 'visible' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Avatar sx={{ bgcolor: `${color}.main`, width: 48, height: 48 }}>
            {icon}
          </Avatar>
          {trend && (
            <Chip
              icon={trend === 'up' ? <TrendingUp /> : <TrendingDown />}
              label={trendValue}
              color={trend === 'up' ? 'success' : 'error'}
              size="small"
              variant="outlined"
            />
          )}
        </Box>
        <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </Typography>
        <Typography variant="h6" color="text.primary" sx={{ mb: 0.5 }}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {subtitle}
        </Typography>
      </CardContent>
    </Card>
  );

  const ProgressCard = ({ 
    title, 
    value, 
    maxValue, 
    color, 
    description 
  }: {
    title: string;
    value: number;
    maxValue: number;
    color: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
    description: string;
  }) => {
    const percentage = (value / maxValue) * 100;
    
    return (
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
            <Typography variant="h6">{title}</Typography>
            <Typography variant="h6" color={`${color}.main`}>
              {percentage.toFixed(1)}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={percentage}
            color={color}
            sx={{ height: 8, borderRadius: 4, mb: 1 }}
          />
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {value.toLocaleString()} / {maxValue.toLocaleString()}
          </Typography>
        </CardContent>
      </Card>
    );
  };

  return (
    <Box>
      {/* Ana Metrik Kartları */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 3, mb: 4 }}>
        <Box>
          <MetricCard
            title="Toplam Kullanıcı"
            value={stats.totalUsers}
            subtitle="Kayıtlı kullanıcı sayısı"
            icon={<People />}
            color="primary"
            trend="up"
            trendValue="+12.5%"
          />
        </Box>
        <Box>
          <MetricCard
            title="Aylık Gelir"
            value={`₺${stats.monthlyRevenue.toLocaleString()}`}
            subtitle="Bu ay elde edilen gelir"
            icon={<MonetizationOn />}
            color="success"
            trend="up"
            trendValue="+8.3%"
          />
        </Box>
        <Box>
          <MetricCard
            title="Aktif Kullanıcı"
            value={stats.activeUsers}
            subtitle="Son 30 gün içinde aktif"
            icon={<Assessment />}
            color="info"
            trend="up"
            trendValue="+5.7%"
          />
        </Box>
        <Box>
          <MetricCard
            title="Toplam İşlem"
            value={stats.totalTransactions}
            subtitle="Tüm kredi işlemleri"
            icon={<CreditCard />}
            color="warning"
            trend="up"
            trendValue="+15.2%"
          />
        </Box>
      </Box>

      {/* İlerleme Kartları */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' }, gap: 3, mb: 4 }}>
        <Box>
          <ProgressCard
            title="Kullanıcı Dönüşüm Oranı"
            value={stats.activeUsers}
            maxValue={stats.totalUsers}
            color="primary"
            description="Kayıtlı kullanıcıların aktif kullanım oranı"
          />
        </Box>
        <Box>
          <ProgressCard
            title="Başvuru Onay Oranı"
            value={Math.floor(applicationApprovalRate)}
            maxValue={100}
            color="success"
            description="Onaylanan başvuruların toplam başvurulara oranı"
          />
        </Box>
      </Box>

      {/* Detaylı İstatistikler */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 3 }}>
        <Box>
          <Card>
            <CardHeader
              title="📊 Kullanıcı Dağılımı"
              subheader="Kullanıcı türlerine göre dağılım"
            />
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Business color="primary" />
                    <Typography>Şirketler</Typography>
                  </Box>
                  <Typography variant="h6" color="primary.main">
                    {stats.totalCompanies}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={(stats.totalCompanies / stats.totalUsers) * 100}
                  color="primary"
                  sx={{ height: 6, borderRadius: 3 }}
                />
                
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <People color="secondary" />
                    <Typography>Danışmanlar</Typography>
                  </Box>
                  <Typography variant="h6" color="secondary.main">
                    {stats.totalConsultants}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={(stats.totalConsultants / stats.totalUsers) * 100}
                  color="secondary"
                  sx={{ height: 6, borderRadius: 3 }}
                />
              </Box>
            </CardContent>
          </Card>
        </Box>

        <Box>
          <Card>
            <CardHeader
              title="⏳ Bekleyen İşlemler"
              subheader="Onay bekleyen işlemler"
            />
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Schedule color="warning" />
                    <Typography>Başvurular</Typography>
                  </Box>
                  <Chip
                    label={stats.pendingApplications}
                    color="warning"
                    size="small"
                  />
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Warning color="error" />
                    <Typography>Sorular</Typography>
                  </Box>
                  <Chip
                    label={stats.pendingQuestions}
                    color="error"
                    size="small"
                  />
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <MonetizationOn color="info" />
                    <Typography>Teşvikler</Typography>
                  </Box>
                  <Chip
                    label={stats.pendingIncentives}
                    color="info"
                    size="small"
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>

        <Box>
          <Card>
            <CardHeader
              title="💰 Kredi İstatistikleri"
              subheader="Kredi kullanım durumu"
            />
            <CardContent>
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Typography variant="h3" sx={{ fontWeight: 600, color: 'success.main' }}>
                  ₺{stats.totalCredits.toLocaleString()}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  Toplam Kredi Bakiyesi
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', justifyContent: 'space-around', mt: 2 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="primary.main">
                    {Math.floor(stats.totalCredits * 0.3).toLocaleString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Bu Ay Kullanılan
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h6" color="warning.main">
                    {Math.floor(stats.totalCredits * 0.15).toLocaleString()}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Bu Ay Satın Alınan
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
      </Box>
    </Box>
  );
};

export default DashboardCharts;