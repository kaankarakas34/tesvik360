import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Card,
  CardContent,
  Avatar,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Badge,
  Tooltip,
  IconButton
} from '@mui/material';
import {
  Person as PersonIcon,
  Business as BusinessIcon,
  TrendingUp as TrendingUpIcon,
  Chat as ChatIcon,
  Assignment as AssignmentIcon,
  AttachMoney as AttachMoneyIcon,
  Schedule as ScheduleIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationOnIcon,
  CalendarToday as CalendarTodayIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  Analytics as AnalyticsIcon,
  Dashboard as DashboardIcon,
  Storage as StorageIcon,
  Speed as SpeedIcon,
  Security as SecurityIcon,
  Update as UpdateIcon
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { tr } from 'date-fns/locale';


interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  role: 'USER' | 'CONSULTANT' | 'ADMIN';
  status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED';
  createdAt: string;
  lastLoginAt?: string;
  avatar?: string;
  company?: string;
  sector?: string;
  credits: number;
  totalApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  pendingApplications: number;
  totalChats: number;
  activeChats: number;
  totalTickets: number;
  resolvedTickets: number;
}

interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  totalChats: number;
  activeChats: number;
  totalTickets: number;
  openTickets: number;
  resolvedTickets: number;
  totalIncentives: number;
  totalRegulations: number;
  systemUptime: string;
  databaseSize: string;
  serverLoad: number;
  memoryUsage: number;
  diskUsage: number;
  lastBackup: string;
  securityAlerts: number;
}

interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  description: string;
  timestamp: string;
  ipAddress: string;
  userAgent: string;
  status: 'SUCCESS' | 'FAILED' | 'WARNING';
}

interface DetailedViewPanelProps {
  // Props can be added later for data fetching
}

const DetailedViewPanel: React.FC<DetailedViewPanelProps> = () => {
  const [currentTab, setCurrentTab] = useState(0);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userDetailOpen, setUserDetailOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Sample data - in real app, this would come from API
  const [users] = useState<User[]>([
    {
      id: '1',
      firstName: 'Mehmet',
      lastName: 'Yılmaz',
      email: 'mehmet@techcorp.com',
      phone: '+90 532 123 4567',
      role: 'USER',
      status: 'ACTIVE',
      createdAt: '2024-01-15T10:00:00Z',
      lastLoginAt: '2024-01-20T14:30:00Z',
      company: 'TechCorp A.Ş.',
      sector: 'Teknoloji',
      credits: 150,
      totalApplications: 5,
      approvedApplications: 3,
      rejectedApplications: 1,
      pendingApplications: 1,
      totalChats: 8,
      activeChats: 2,
      totalTickets: 3,
      resolvedTickets: 2
    },
    {
      id: '2',
      firstName: 'Dr. Ayşe',
      lastName: 'Demir',
      email: 'ayse@consultant.com',
      phone: '+90 533 987 6543',
      role: 'CONSULTANT',
      status: 'ACTIVE',
      createdAt: '2024-01-10T09:00:00Z',
      lastLoginAt: '2024-01-20T16:45:00Z',
      company: 'Danışmanlık Merkezi',
      sector: 'Danışmanlık',
      credits: 0,
      totalApplications: 0,
      approvedApplications: 0,
      rejectedApplications: 0,
      pendingApplications: 0,
      totalChats: 15,
      activeChats: 5,
      totalTickets: 2,
      resolvedTickets: 2
    }
  ]);
  
  const [systemStats] = useState<SystemStats>({
    totalUsers: 1247,
    activeUsers: 892,
    totalApplications: 3456,
    pendingApplications: 234,
    approvedApplications: 2890,
    rejectedApplications: 332,
    totalChats: 5678,
    activeChats: 123,
    totalTickets: 890,
    openTickets: 45,
    resolvedTickets: 845,
    totalIncentives: 156,
    totalRegulations: 89,
    systemUptime: '99.8%',
    databaseSize: '2.4 GB',
    serverLoad: 65,
    memoryUsage: 78,
    diskUsage: 45,
    lastBackup: '2024-01-20T02:00:00Z',
    securityAlerts: 3
  });
  
  const [activityLogs] = useState<ActivityLog[]>([
    {
      id: '1',
      userId: '1',
      userName: 'Mehmet Yılmaz',
      action: 'LOGIN',
      description: 'Kullanıcı sisteme giriş yaptı',
      timestamp: '2024-01-20T14:30:00Z',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      status: 'SUCCESS'
    },
    {
      id: '2',
      userId: '2',
      userName: 'Dr. Ayşe Demir',
      action: 'APPLICATION_REVIEW',
      description: 'AR-GE teşviki başvurusunu inceledi',
      timestamp: '2024-01-20T13:15:00Z',
      ipAddress: '192.168.1.101',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      status: 'SUCCESS'
    },
    {
      id: '3',
      userId: '1',
      userName: 'Mehmet Yılmaz',
      action: 'APPLICATION_SUBMIT',
      description: 'Yeni teşvik başvurusu gönderdi',
      timestamp: '2024-01-20T12:00:00Z',
      ipAddress: '192.168.1.100',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      status: 'SUCCESS'
    },
    {
      id: '4',
      userId: 'unknown',
      userName: 'Bilinmeyen Kullanıcı',
      action: 'LOGIN_FAILED',
      description: 'Başarısız giriş denemesi',
      timestamp: '2024-01-20T11:30:00Z',
      ipAddress: '203.0.113.1',
      userAgent: 'curl/7.68.0',
      status: 'FAILED'
    }
  ]);

  // Chart data
  const userGrowthData = [
    { month: 'Oca', users: 850 },
    { month: 'Şub', users: 920 },
    { month: 'Mar', users: 1050 },
    { month: 'Nis', users: 1180 },
    { month: 'May', users: 1247 }
  ];

  const applicationStatusData = [
    { name: 'Onaylandı', value: systemStats.approvedApplications, color: '#4caf50' },
    { name: 'Beklemede', value: systemStats.pendingApplications, color: '#ff9800' },
    { name: 'Reddedildi', value: systemStats.rejectedApplications, color: '#f44336' }
  ];

  const systemPerformanceData = [
    { name: 'CPU', value: systemStats.serverLoad },
    { name: 'Bellek', value: systemStats.memoryUsage },
    { name: 'Disk', value: systemStats.diskUsage }
  ];

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleUserDetail = (user: User) => {
    setSelectedUser(user);
    setUserDetailOpen(true);
  };

  const formatDate = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), {
      addSuffix: true,
      locale: tr
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'success';
      case 'INACTIVE': return 'default';
      case 'SUSPENDED': return 'error';
      case 'SUCCESS': return 'success';
      case 'FAILED': return 'error';
      case 'WARNING': return 'warning';
      default: return 'default';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE':
      case 'SUCCESS':
        return <CheckCircleIcon />;
      case 'INACTIVE':
        return <CancelIcon />;
      case 'SUSPENDED':
      case 'FAILED':
        return <WarningIcon />;
      case 'WARNING':
        return <WarningIcon />;
      default:
        return <InfoIcon />;
    }
  };

  const refreshData = () => {
    setLoading(true);
    // Simulate data refresh
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  const exportData = () => {
    // Simulate data export
    console.log('Veri dışa aktarılıyor...');
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 'bold' }}>
          Detaylı Görüntüleme Paneli
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={refreshData}
            disabled={loading}
            sx={{ borderRadius: 2 }}
          >
            Yenile
          </Button>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={exportData}
            sx={{ borderRadius: 2 }}
          >
            Dışa Aktar
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Tabs */}
      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={currentTab}
          onChange={handleTabChange}
          aria-label="detailed view tabs"
          variant="fullWidth"
        >
          <Tab icon={<DashboardIcon />} label="Sistem İstatistikleri" />
          <Tab icon={<PersonIcon />} label="Kullanıcı Detayları" />
          <Tab icon={<AnalyticsIcon />} label="Analitik Raporlar" />
          <Tab icon={<SecurityIcon />} label="Aktivite Günlükleri" />
        </Tabs>
      </Paper>

      {/* System Statistics Tab */}
      {currentTab === 0 && (
        <Box>
          {/* System Overview Cards */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, gap: 3, mb: 4 }}>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom variant="body2">
                      Sistem Çalışma Süresi
                    </Typography>
                    <Typography variant="h4" component="div">
                      {systemStats.systemUptime}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'success.main' }}>
                    <SpeedIcon />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom variant="body2">
                      Veritabanı Boyutu
                    </Typography>
                    <Typography variant="h4" component="div">
                      {systemStats.databaseSize}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'info.main' }}>
                    <StorageIcon />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom variant="body2">
                      Son Yedekleme
                    </Typography>
                    <Typography variant="h6" component="div">
                      {formatDate(systemStats.lastBackup)}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'warning.main' }}>
                    <UpdateIcon />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography color="text.secondary" gutterBottom variant="body2">
                      Güvenlik Uyarıları
                    </Typography>
                    <Typography variant="h4" component="div">
                      {systemStats.securityAlerts}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: systemStats.securityAlerts > 0 ? 'error.main' : 'success.main' }}>
                    <SecurityIcon />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Box>

          {/* System Performance */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3, mb: 4 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Sistem Performansı
                </Typography>
                <Box sx={{ mt: 2 }}>
                  {systemPerformanceData.map((item) => (
                    <Box key={item.name} sx={{ mb: 2 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                        <Typography variant="body2">{item.name}</Typography>
                        <Typography variant="body2">{item.value}%</Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={item.value}
                        color={item.value > 80 ? 'error' : item.value > 60 ? 'warning' : 'success'}
                      />
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Başvuru Durumu Dağılımı
                </Typography>
                <Box sx={{ height: 200, mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {applicationStatusData.map((item, index) => (
                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Box sx={{ width: 16, height: 16, bgcolor: item.color, borderRadius: 1 }} />
                      <Typography variant="body2" sx={{ flex: 1 }}>{item.name}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{item.value}</Typography>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Box>

          {/* Detailed Statistics */}
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Detaylı İstatistikler
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, gap: 3, mt: 1 }}>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="primary.main">
                    {systemStats.totalUsers.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Toplam Kullanıcı
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="success.main">
                    {systemStats.activeUsers.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Aktif Kullanıcı
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="info.main">
                    {systemStats.totalApplications.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Toplam Başvuru
                  </Typography>
                </Box>
                <Box sx={{ textAlign: 'center' }}>
                  <Typography variant="h4" color="warning.main">
                    {systemStats.totalChats.toLocaleString()}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Toplam Sohbet
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Box>
      )}

      {/* User Details Tab */}
      {currentTab === 1 && (
        <Box>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Kullanıcı</TableCell>
                  <TableCell>Rol</TableCell>
                  <TableCell>Durum</TableCell>
                  <TableCell>Son Giriş</TableCell>
                  <TableCell>İstatistikler</TableCell>
                  <TableCell align="right">İşlemler</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id} hover>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ bgcolor: 'primary.main' }}>
                          {user.firstName[0]}{user.lastName[0]}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                            {user.firstName} {user.lastName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {user.email}
                          </Typography>
                          {user.company && (
                            <Typography variant="caption" color="text.secondary">
                              {user.company}
                            </Typography>
                          )}
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.role}
                        color={user.role === 'ADMIN' ? 'error' : user.role === 'CONSULTANT' ? 'secondary' : 'primary'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(user.status)}
                        label={user.status}
                        color={getStatusColor(user.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      {user.lastLoginAt ? (
                        <Typography variant="body2">
                          {formatDate(user.lastLoginAt)}
                        </Typography>
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          Hiç giriş yapmamış
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        <Chip label={`${user.totalApplications} Başvuru`} size="small" variant="outlined" />
                        <Chip label={`${user.activeChats} Aktif Sohbet`} size="small" variant="outlined" />
                        {user.credits > 0 && (
                          <Chip label={`${user.credits} Kredi`} size="small" variant="outlined" color="success" />
                        )}
                      </Box>
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        onClick={() => handleUserDetail(user)}
                        size="small"
                      >
                        <VisibilityIcon />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* Analytics Tab */}
      {currentTab === 2 && (
        <Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Kullanıcı Büyümesi
                </Typography>
                <Box sx={{ height: 300, mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary">Aylık Kullanıcı Sayıları</Typography>
                  {userGrowthData.map((item, index) => (
                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="body2" sx={{ minWidth: 40 }}>{item.month}</Typography>
                      <Box sx={{ flex: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={(item.users / 1500) * 100}
                          sx={{ height: 8, borderRadius: 1 }}
                        />
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', minWidth: 60 }}>{item.users}</Typography>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Aylık Başvuru Sayıları
                </Typography>
                <Box sx={{ height: 300, mt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary">Aylık Başvuru Sayıları</Typography>
                  {[
                    { month: 'Oca', applications: 450 },
                    { month: 'Şub', applications: 520 },
                    { month: 'Mar', applications: 680 },
                    { month: 'Nis', applications: 750 },
                    { month: 'May', applications: 890 }
                  ].map((item, index) => (
                    <Box key={index} sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="body2" sx={{ minWidth: 40 }}>{item.month}</Typography>
                      <Box sx={{ flex: 1 }}>
                        <LinearProgress
                          variant="determinate"
                          value={(item.applications / 1000) * 100}
                          sx={{ height: 8, borderRadius: 1 }}
                          color="success"
                        />
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', minWidth: 60 }}>{item.applications}</Typography>
                    </Box>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Box>
        </Box>
      )}

      {/* Activity Logs Tab */}
      {currentTab === 3 && (
        <Box>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Kullanıcı</TableCell>
                  <TableCell>İşlem</TableCell>
                  <TableCell>Açıklama</TableCell>
                  <TableCell>Zaman</TableCell>
                  <TableCell>IP Adresi</TableCell>
                  <TableCell>Durum</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {activityLogs.map((log) => (
                  <TableRow key={log.id} hover>
                    <TableCell>
                      <Typography variant="subtitle2">
                        {log.userName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ID: {log.userId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={log.action}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {log.description}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(log.timestamp)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                        {log.ipAddress}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={getStatusIcon(log.status)}
                        label={log.status}
                        color={getStatusColor(log.status) as any}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* User Detail Dialog */}
      <Dialog open={userDetailOpen} onClose={() => setUserDetailOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <PersonIcon />
            Kullanıcı Detayları
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedUser && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, mt: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}>
                  {selectedUser.firstName[0]}{selectedUser.lastName[0]}
                </Avatar>
                <Box>
                  <Typography variant="h6">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {selectedUser.email}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                    <Chip
                      label={selectedUser.role}
                      color={selectedUser.role === 'ADMIN' ? 'error' : selectedUser.role === 'CONSULTANT' ? 'secondary' : 'primary'}
                      size="small"
                    />
                    <Chip
                      icon={getStatusIcon(selectedUser.status)}
                      label={selectedUser.status}
                      color={getStatusColor(selectedUser.status) as any}
                      size="small"
                    />
                  </Box>
                </Box>
              </Box>
              
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    İletişim Bilgileri
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon>
                        <EmailIcon />
                      </ListItemIcon>
                      <ListItemText primary={selectedUser.email} />
                    </ListItem>
                    {selectedUser.phone && (
                      <ListItem>
                        <ListItemIcon>
                          <PhoneIcon />
                        </ListItemIcon>
                        <ListItemText primary={selectedUser.phone} />
                      </ListItem>
                    )}
                    {selectedUser.company && (
                      <ListItem>
                        <ListItemIcon>
                          <BusinessIcon />
                        </ListItemIcon>
                        <ListItemText primary={selectedUser.company} secondary={selectedUser.sector} />
                      </ListItem>
                    )}
                  </List>
                </Box>
                
                <Box>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Hesap Bilgileri
                  </Typography>
                  <List dense>
                    <ListItem>
                      <ListItemIcon>
                        <CalendarTodayIcon />
                      </ListItemIcon>
                      <ListItemText 
                        primary="Kayıt Tarihi" 
                        secondary={formatDate(selectedUser.createdAt)} 
                      />
                    </ListItem>
                    {selectedUser.lastLoginAt && (
                      <ListItem>
                        <ListItemIcon>
                          <ScheduleIcon />
                        </ListItemIcon>
                        <ListItemText 
                          primary="Son Giriş" 
                          secondary={formatDate(selectedUser.lastLoginAt)} 
                        />
                      </ListItem>
                    )}
                    {selectedUser.credits > 0 && (
                      <ListItem>
                        <ListItemIcon>
                          <AttachMoneyIcon />
                        </ListItemIcon>
                        <ListItemText 
                          primary="Kredi Bakiyesi" 
                          secondary={`${selectedUser.credits} kredi`} 
                        />
                      </ListItem>
                    )}
                  </List>
                </Box>
              </Box>
              
              <Box>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Aktivite İstatistikleri
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr 1fr', sm: '1fr 1fr 1fr 1fr' }, gap: 2, mt: 1 }}>
                  <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'primary.50', borderRadius: 1 }}>
                    <Typography variant="h6" color="primary.main">
                      {selectedUser.totalApplications}
                    </Typography>
                    <Typography variant="caption">
                      Toplam Başvuru
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'success.50', borderRadius: 1 }}>
                    <Typography variant="h6" color="success.main">
                      {selectedUser.approvedApplications}
                    </Typography>
                    <Typography variant="caption">
                      Onaylanan
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'info.50', borderRadius: 1 }}>
                    <Typography variant="h6" color="info.main">
                      {selectedUser.totalChats}
                    </Typography>
                    <Typography variant="caption">
                      Toplam Sohbet
                    </Typography>
                  </Box>
                  <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'warning.50', borderRadius: 1 }}>
                    <Typography variant="h6" color="warning.main">
                      {selectedUser.totalTickets}
                    </Typography>
                    <Typography variant="caption">
                      Toplam Ticket
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUserDetailOpen(false)}>Kapat</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DetailedViewPanel;