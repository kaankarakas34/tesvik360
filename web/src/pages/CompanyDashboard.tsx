import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Avatar,
  Chip,
  LinearProgress,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Alert,
  Drawer,
  Slide,
  Paper,
} from '@mui/material';
import {
  Dashboard,
  TrendingUp,
  Chat,
  AccountBalance,
  Add,
  CheckCircle,
  Schedule,
  Warning,
  Assignment,
  QuestionAnswer,
  CreditCard,
  Assessment,
  Visibility,
  Edit,
  MonetizationOn,
  Person,
  Close,
  ArrowForward,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  companyId?: string;
}

interface Credit {
  id: string;
  amount: number;
  usedAmount: number;
  expiresAt: string;
}

interface Incentive {
  id: string;
  title: string;
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';
  amount: number;
  createdAt: string;
  updatedAt: string;
  consultant?: string;
}

interface DashboardStats {
  totalCredits: number;
  usedCredits: number;
  activeIncentives: number;
  completedIncentives: number;
}

const CompanyDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<DashboardStats>({
    totalCredits: 0,
    usedCredits: 0,
    activeIncentives: 0,
    completedIncentives: 0,
  });
  const [credits, setCredits] = useState<Credit[]>([]);
  const [incentives, setIncentives] = useState<Incentive[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogType, setDialogType] = useState<'incentive' | 'credit' | 'chat'>('incentive');
  const [consultantMenuOpen, setConsultantMenuOpen] = useState(false);
  const [companyDetailOpen, setCompanyDetailOpen] = useState(false);
  const [selectedIncentive, setSelectedIncentive] = useState<Incentive | null>(null);

  // Mock consultant data
  const consultants = [
    { id: '1', name: 'Ahmet Yılmaz', specialty: 'AR-GE Uzmanı', avatar: 'AY', available: true },
    { id: '2', name: 'Ayşe Demir', specialty: 'İstihdam Uzmanı', avatar: 'AD', available: true },
    { id: '3', name: 'Mehmet Kaya', specialty: 'Yatırım Uzmanı', avatar: 'MK', available: false },
    { id: '4', name: 'Fatma Özkan', specialty: 'İhracat Uzmanı', avatar: 'FÖ', available: true },
  ];

  useEffect(() => {
    // Get user from localStorage
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      // Redirect if not company user
      if (parsedUser.role !== 'COMPANY') {
        navigate('/dashboard');
        return;
      }
    } else {
      navigate('/login');
      return;
    }

    // Fetch dashboard data
    fetchDashboardData();
  }, [navigate]);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      // Fetch credits
      const creditsResponse = await fetch('http://localhost:3002/api/v1/credits', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (creditsResponse.ok) {
        const creditsData = await creditsResponse.json();
        setCredits(creditsData.data?.credits || []);
        
        // Her ay 3 kredi, maksimum 3 kredi
        const totalCredits = Math.min(creditsData.data?.totalCredits || 3, 3);
        const usedCredits = (creditsData.data?.credits || []).reduce(
          (sum: number, credit: Credit) => sum + credit.usedAmount, 0
        );
        
        setStats(prev => ({
          ...prev,
          totalCredits,
          usedCredits,
        }));
      } else {
        // API başarısız olduğunda varsayılan olarak 3 kredi ver
        setStats(prev => ({
          ...prev,
          totalCredits: 3,
          usedCredits: 0,
        }));
      }

      // Mock incentives data (replace with actual API call)
      const mockIncentives: (Incentive & { consultant?: string })[] = [
        {
          id: '1',
          title: 'AR-GE Teşviki',
          status: 'APPROVED',
          amount: 50000,
          createdAt: '2024-01-15',
          updatedAt: '2024-01-20',
          consultant: 'Ahmet Yılmaz',
        },
        {
          id: '2',
          title: 'İstihdam Teşviki',
          status: 'SUBMITTED',
          amount: 25000,
          createdAt: '2024-01-10',
          updatedAt: '2024-01-10',
          consultant: 'Fatma Demir',
        },
        {
          id: '3',
          title: 'Yatırım Teşviki',
          status: 'DRAFT',
          amount: 100000,
          createdAt: '2024-01-05',
          updatedAt: '2024-01-08',
          consultant: undefined,
        },
      ];
      
      setIncentives(mockIncentives);
      
      const activeIncentives = mockIncentives.filter(i => i.status === 'SUBMITTED' || i.status === 'DRAFT').length;
      const completedIncentives = mockIncentives.filter(i => i.status === 'APPROVED').length;
      
      setStats(prev => ({
        ...prev,
        activeIncentives,
        completedIncentives,
      }));
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDialogOpen = (type: 'incentive' | 'credit' | 'chat') => {
    setDialogType(type);
    setDialogOpen(true);
  };

  const handleChatOpen = (consultantName?: string, incentiveTitle?: string) => {
    const chatInfo = {
      consultantName: consultantName || 'Ahmet Yılmaz',
      incentiveTitle: incentiveTitle || 'Genel Danışmanlık',
      documentNames: ['Proje Dosyası', 'Mali Tablolar', 'Personel Listesi']
    };
    navigate('/chat-page', { state: { chatInfo } });
  };

  const handleConsultantMenuToggle = () => {
    setConsultantMenuOpen(!consultantMenuOpen);
  };

  const handleConsultantSelect = (consultant: any) => {
    setConsultantMenuOpen(false);
    handleChatOpen(consultant.name, 'Genel Danışmanlık');
  };

  const handleNewConsultantRequest = () => {
    setConsultantMenuOpen(false);
    setDialogType('chat');
    setDialogOpen(true);
  };

  const handleDialogClose = () => {
    setDialogOpen(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'success';
      case 'SUBMITTED': return 'warning';
      case 'REJECTED': return 'error';
      default: return 'default';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'Onaylandı';
      case 'SUBMITTED': return 'İnceleniyor';
      case 'REJECTED': return 'Reddedildi';
      case 'DRAFT': return 'Taslak';
      default: return status;
    }
  };

  const StatCard = ({ title, value, subtitle, icon, color, action }: {
    title: string;
    value: string | number;
    subtitle?: string;
    icon: React.ReactNode;
    color: string;
    action?: () => void;
  }) => (
    <Card
      sx={{
        height: '100%',
        background: `linear-gradient(135deg, ${color}15 0%, ${color}25 100%)`,
        border: `1px solid ${color}30`,
        cursor: action ? 'pointer' : 'default',
      }}
      onClick={action}
    >
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography color="text.secondary" gutterBottom variant="h6">
              {title}
            </Typography>
            <Typography variant="h4" sx={{ fontWeight: 600, color }}>
              {typeof value === 'number' ? value.toLocaleString() : value}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>
          <Avatar sx={{ bgcolor: color, width: 56, height: 56 }}>
            {icon}
          </Avatar>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Typography>Yükleniyor...</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1, bgcolor: 'grey.50', minHeight: '100vh' }}>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        {/* Welcome Section */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
            Hoş geldiniz, {user?.firstName} {user?.lastName}!
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Şirket dashboard'unuzdan tüm teşvik işlemlerinizi yönetebilirsiniz.
          </Typography>
        </Box>

        {/* Statistics */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 3, mb: 4 }}>
          <StatCard
            title="Toplam Kredi"
            value={stats.totalCredits}
            subtitle="Mevcut bakiye"
            icon={<AccountBalance />}
            color="#d32f2f"
            action={() => handleDialogOpen('credit')}
          />
          <StatCard
            title="Kullanılan Kredi"
            value={stats.usedCredits}
            subtitle="Toplam harcama"
            icon={<MonetizationOn />}
            color="#ff9800"
          />
          <StatCard
            title="Aktif Teşvikler"
            value={stats.activeIncentives}
            subtitle="İşlemde olan"
            icon={<Schedule />}
            color="#2196f3"
          />
          <StatCard
            title="Tamamlanan"
            value={stats.completedIncentives}
            subtitle="Onaylanan teşvikler"
            icon={<CheckCircle />}
            color="#4caf50"
          />
        </Box>

        {/* Quick Actions */}
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3, mb: 4 }}>
          <Box>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                  Hızlı İşlemler
                </Typography>
                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
                  <Button
                    variant="outlined"
                    startIcon={<Assignment />}
                    fullWidth
                    sx={{ py: 2, justifyContent: 'flex-start' }}
                    onClick={() => navigate('/mevzuat')}
                  >
                    Mevzuat Bilgisi Al
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<QuestionAnswer />}
                    fullWidth
                    sx={{ py: 2, justifyContent: 'flex-start' }}
                    onClick={handleConsultantMenuToggle}
                  >
                    Danışmana Sor
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<CreditCard />}
                    fullWidth
                    sx={{ py: 2, justifyContent: 'flex-start' }}
                    onClick={() => handleDialogOpen('credit')}
                  >
                    Kredi Satın Al
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Assessment />}
                    fullWidth
                    sx={{ py: 2, justifyContent: 'flex-start' }}
                  >
                    Teşvik Checkup
                  </Button>
                </Box>
              </CardContent>
            </Card>
          </Box>
          
          <Box>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>
                  Kredi Durumu
                </Typography>
                <Box sx={{ mb: 2 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="body2">Kullanılan Kredi</Typography>
                    <Typography variant="body2">
                      {stats.usedCredits} / {stats.totalCredits}
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={stats.totalCredits > 0 ? (stats.usedCredits / stats.totalCredits) * 100 : 0}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Kalan bakiye: {stats.totalCredits - stats.usedCredits} kredi
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => handleDialogOpen('credit')}
                >
                  Kredi Satın Al
                </Button>
              </CardContent>
            </Card>
          </Box>
        </Box>

        {/* Recent Incentives */}
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Mevcut Teşvikler
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => handleDialogOpen('incentive')}
                sx={{
                  '& .MuiSvgIcon-root': {
                    animation: 'bounce 1s infinite',
                  },
                  '@keyframes bounce': {
                    '0%, 20%, 50%, 80%, 100%': {
                      transform: 'translateY(0)',
                    },
                    '40%': {
                      transform: 'translateY(-10px)',
                    },
                    '60%': {
                      transform: 'translateY(-5px)',
                    },
                  },
                }}
              >
                Yeni Teşvik
              </Button>
            </Box>

            <List>
              {incentives.map((incentive, index) => (
                <React.Fragment key={incentive.id}>
                  <ListItem
                    sx={{
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                      mb: 1,
                    }}
                  >
                    <ListItemIcon>
                      <Assignment color="primary" />
                    </ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                            {incentive.title}
                          </Typography>
                          <Chip
                            label={getStatusText(incentive.status)}
                            color={getStatusColor(incentive.status) as any}
                            size="small"
                          />
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="body2" color="text.secondary">
                            Tutar: {incentive.amount.toLocaleString()} TL
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Danışman: {incentive.consultant || 'Atanmadı'}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            Son güncelleme: {new Date(incentive.updatedAt).toLocaleDateString('tr-TR')}
                          </Typography>
                        </Box>
                      }
                    />
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <IconButton size="small" onClick={() => {
                        setSelectedIncentive(incentive);
                        setCompanyDetailOpen(true);
                      }}>
                        <Visibility />
                      </IconButton>
                      <IconButton size="small">
                        <Edit />
                      </IconButton>
                      <IconButton size="small" onClick={() => handleChatOpen(incentive.consultant, incentive.title)}>
                        <QuestionAnswer />
                      </IconButton>
                    </Box>
                  </ListItem>
                  {index < incentives.length - 1 && <Divider sx={{ my: 1 }} />}
                </React.Fragment>
              ))}
            </List>
          </CardContent>
        </Card>
      </Container>

      {/* Consultant Menu Drawer */}
      <Drawer
        anchor="right"
        open={consultantMenuOpen}
        onClose={handleConsultantMenuToggle}
        sx={{
          '& .MuiDrawer-paper': {
            width: 350,
            bgcolor: 'background.paper',
            boxShadow: 3,
          },
        }}
      >
        <Box sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Danışman Seç
            </Typography>
            <IconButton onClick={handleConsultantMenuToggle} size="small">
              <Close />
            </IconButton>
          </Box>
          
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Mevcut danışmanlarımızdan birini seçin veya yeni bir danışman talebi oluşturun.
          </Typography>
          
          <List sx={{ p: 0 }}>
            {consultants.map((consultant) => (
              <ListItem
                key={consultant.id}
                sx={{
                  mb: 1,
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: 2,
                  cursor: consultant.available ? 'pointer' : 'not-allowed',
                  opacity: consultant.available ? 1 : 0.6,
                  '&:hover': {
                    bgcolor: consultant.available ? 'action.hover' : 'transparent',
                  },
                }}
                onClick={() => consultant.available && handleConsultantSelect(consultant)}
              >
                <ListItemIcon>
                  <Avatar
                    sx={{
                      bgcolor: consultant.available ? 'primary.main' : 'grey.400',
                      width: 40,
                      height: 40,
                      fontSize: '0.875rem',
                    }}
                  >
                    {consultant.avatar}
                  </Avatar>
                </ListItemIcon>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                        {consultant.name}
                      </Typography>
                      <Chip
                        label={consultant.available ? 'Müsait' : 'Meşgul'}
                        size="small"
                        color={consultant.available ? 'success' : 'default'}
                        sx={{ fontSize: '0.75rem' }}
                      />
                    </Box>
                  }
                  secondary={consultant.specialty}
                />
                {consultant.available && (
                  <ArrowForward sx={{ color: 'text.secondary', fontSize: 20 }} />
                )}
              </ListItem>
            ))}
          </List>
          
          <Divider sx={{ my: 3 }} />
          
          <Button
            variant="outlined"
            fullWidth
            startIcon={<Add />}
            onClick={handleNewConsultantRequest}
            sx={{
              py: 1.5,
              borderStyle: 'dashed',
              '&:hover': {
                borderStyle: 'dashed',
              },
            }}
          >
            Başka Danışmana Sor
          </Button>
        </Box>
      </Drawer>

      {/* Dialogs */}
      <Dialog open={dialogOpen} onClose={handleDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle>
          {dialogType === 'incentive' && 'Yeni Teşvik Başvurusu'}
          {dialogType === 'credit' && 'Kredi Satın Al'}
          {dialogType === 'chat' && 'Danışmana Soru Sor'}
        </DialogTitle>
        <DialogContent>
          {dialogType === 'incentive' && (
            <Box sx={{ pt: 2 }}>
              <Alert severity="info" sx={{ mb: 2 }}>
                Teşvik başvurunuzu hazırlamak için gerekli bilgileri doldurun.
              </Alert>
              <TextField
                label="Teşvik Türü"
                fullWidth
                sx={{ mb: 2 }}
                select
              >
                <MenuItem value="arge">AR-GE Teşviki</MenuItem>
                <MenuItem value="istihdam">İstihdam Teşviki</MenuItem>
                <MenuItem value="yatirim">Yatırım Teşviki</MenuItem>
                <MenuItem value="ihracat">İhracat Teşviki</MenuItem>
              </TextField>
              <TextField
                label="Başvuru Tutarı (TL)"
                type="number"
                fullWidth
                sx={{ mb: 2 }}
              />
              <TextField
                label="Açıklama"
                multiline
                rows={4}
                fullWidth
              />
            </Box>
          )}
          
          {dialogType === 'credit' && (
            <Box sx={{ pt: 2 }}>
              <Alert severity="info" sx={{ mb: 2 }}>
                Kredi satın alarak danışmanlık hizmetlerinden yararlanabilirsiniz.
              </Alert>
              <TextField
                label="Kredi Miktarı"
                type="number"
                fullWidth
                sx={{ mb: 2 }}
                helperText="1 kredi = 1 TL"
              />
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Ödeme Yöntemi</InputLabel>
                <Select label="Ödeme Yöntemi">
                  <MenuItem value="credit_card">Kredi Kartı</MenuItem>
                  <MenuItem value="bank_transfer">Banka Havalesi</MenuItem>
                  <MenuItem value="eft">EFT</MenuItem>
                </Select>
              </FormControl>
            </Box>
          )}
          
          {dialogType === 'chat' && (
            <Box sx={{ pt: 2 }}>
              <Alert severity="info" sx={{ mb: 2 }}>
                Uzman danışmanlarımızla iletişime geçin.
              </Alert>
              <TextField
                label="Konu"
                fullWidth
                sx={{ mb: 2 }}
              />
              <TextField
                label="Mesajınız"
                multiline
                rows={4}
                fullWidth
                sx={{ mb: 2 }}
              />
              <FormControl fullWidth>
                <InputLabel>Danışman Seçin</InputLabel>
                <Select label="Danışman Seçin">
                  <MenuItem value="1">Ahmet Yılmaz - AR-GE Uzmanı</MenuItem>
                  <MenuItem value="2">Ayşe Demir - İstihdam Uzmanı</MenuItem>
                  <MenuItem value="3">Mehmet Kaya - Yatırım Uzmanı</MenuItem>
                </Select>
              </FormControl>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>İptal</Button>
          <Button variant="contained">
            {dialogType === 'incentive' && 'Başvuru Yap'}
            {dialogType === 'credit' && 'Satın Al'}
            {dialogType === 'chat' && 'Mesaj Gönder'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Company Detail Dialog */}
      <Dialog
        open={companyDetailOpen}
        onClose={() => setCompanyDetailOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              Firma Detayları
            </Typography>
            <IconButton onClick={() => setCompanyDetailOpen(false)} size="small">
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedIncentive && (
            <Box sx={{ pt: 2 }}>
              <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
                 <Box sx={{ flex: 1 }}>
                  <Card sx={{ mb: 2 }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom color="primary">
                        Teşvik Bilgileri
                      </Typography>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Teşvik Adı
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {selectedIncentive.title}
                        </Typography>
                      </Box>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Durum
                        </Typography>
                        <Chip
                          label={getStatusText(selectedIncentive.status)}
                          color={getStatusColor(selectedIncentive.status) as any}
                          size="small"
                        />
                      </Box>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Tutar
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          ₺{selectedIncentive.amount.toLocaleString()}
                        </Typography>
                      </Box>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Oluşturma Tarihi
                        </Typography>
                        <Typography variant="body1">
                          {new Date(selectedIncentive.createdAt).toLocaleDateString('tr-TR')}
                        </Typography>
                      </Box>
                      {selectedIncentive.consultant && (
                        <Box sx={{ mb: 2 }}>
                          <Typography variant="body2" color="text.secondary">
                            Atanan Danışman
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {selectedIncentive.consultant}
                          </Typography>
                        </Box>
                      )}
                    </CardContent>
                  </Card>
                </Box>
                 <Box sx={{ flex: 1 }}>
                  <Card>
                    <CardContent>
                      <Typography variant="h6" gutterBottom color="primary">
                        Firma Bilgileri
                      </Typography>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Firma Adı
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {user?.firstName} {user?.lastName} Şirketi
                        </Typography>
                      </Box>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          E-posta
                        </Typography>
                        <Typography variant="body1">
                          {user?.email}
                        </Typography>
                      </Box>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Kullanıcı ID
                        </Typography>
                        <Typography variant="body1">
                          {user?.id}
                        </Typography>
                      </Box>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Rol
                        </Typography>
                        <Chip
                          label="Firma"
                          color="primary"
                          size="small"
                        />
                      </Box>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Toplam Kredi
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {stats.totalCredits}
                        </Typography>
                      </Box>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="body2" color="text.secondary">
                          Kullanılan Kredi
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {stats.usedCredits}
                        </Typography>
                      </Box>
                    </CardContent>
                  </Card>
                </Box>
               </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCompanyDetailOpen(false)}>
            Kapat
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CompanyDashboard;