import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Avatar,
  Chip,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  CircularProgress,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Grid
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
  Edit as EditIcon,
  CreditCard as CreditCardIcon,
  History as HistoryIcon
} from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import { api } from '../services/api';
import MemberProfile from './MemberProfile';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: string;
  isActive: boolean;
  isApproved: boolean;
  createdAt: string;
  updatedAt: string;
  company?: {
    id: string;
    companyName: string;
    taxNumber: string;
    address: string;
    sector: string;
    employeeCount: number;
    isApproved: boolean;
  };
  consultant?: {
    id: string;
    experience: number;
    specialization: string[];
    hourlyRate?: number;
    bio?: string;
    rating?: number;
    totalReviews: number;
    isApproved: boolean;
    isVerified: boolean;
  };
}

interface Credit {
  id: string;
  amount: number;
  createdAt: string;
  updatedAt: string;
}

interface CreditTransaction {
  id: string;
  amount: number;
  type: string;
  description?: string;
  createdAt: string;
}

interface CreditAssignDialogProps {
  open: boolean;
  onClose: () => void;
  onAssign: (amount: number) => void;
  loading: boolean;
}

const CreditAssignDialog: React.FC<CreditAssignDialogProps> = ({ open, onClose, onAssign, loading }) => {
  const [amount, setAmount] = useState<string>('');

  const handleAssign = () => {
    const numAmount = parseInt(amount);
    if (numAmount > 0) {
      onAssign(numAmount);
      setAmount('');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Kredi Tanımla</DialogTitle>
      <DialogContent>
        <TextField
          autoFocus
          margin="dense"
          label="Kredi Miktarı"
          type="number"
          fullWidth
          variant="outlined"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          sx={{ mt: 2 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          İptal
        </Button>
        <Button 
          onClick={handleAssign} 
          variant="contained" 
          disabled={loading || !amount || parseInt(amount) <= 0}
        >
          {loading ? <CircularProgress size={20} /> : 'Tanımla'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const UserProfile: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [credits, setCredits] = useState<Credit | null>(null);
  const [creditTransactions, setCreditTransactions] = useState<CreditTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creditDialogOpen, setCreditDialogOpen] = useState(false);
  const [creditAssignLoading, setCreditAssignLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchUserData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch user details
      const userResponse = await api.get(`/v1/users/${userId}`);
      setUser(userResponse.user);
      
      // Fetch user credits if user is a company
      if (userResponse.user.role === 'COMPANY' && userResponse.user.company) {
        try {
          const creditsResponse = await api.get(`/v1/credits`, {
            headers: {
              'X-Company-Id': userResponse.user.company.id
            }
          });
          setCredits(creditsResponse.credit);
          
          // Fetch credit transactions
          const transactionsResponse = await api.get(`/v1/credits/transactions`, {
            headers: {
              'X-Company-Id': userResponse.user.company.id
            }
          });
          setCreditTransactions(transactionsResponse.transactions || []);
        } catch (creditError) {
          console.log('Credit data not available for this user');
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Kullanıcı bilgileri yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchUserData();
    }
  }, [userId, fetchUserData]);

  const handleAssignCredits = async (amount: number) => {
    if (!userId) return;
    
    try {
      setCreditAssignLoading(true);
      await api.post('/v1/credits/assign', {
        userId,
        amount
      });
      
      setSuccessMessage(`${amount} kredi başarıyla tanımlandı`);
      setCreditDialogOpen(false);
      
      // Refresh credit data
      await fetchUserData();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Kredi tanımlanırken hata oluştu');
    } finally {
      setCreditAssignLoading(false);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'error';
      case 'COMPANY': return 'primary';
      case 'CONSULTANT': return 'secondary';
      default: return 'default';
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'Admin';
      case 'COMPANY': return 'Şirket';
      case 'CONSULTANT': return 'Danışman';
      default: return role;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
          <CircularProgress size={60} />
        </Box>
      </Container>
    );
  }

  if (error || !user) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert severity="error">
          {error || 'Kullanıcı bulunamadı'}
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Kullanıcı Profili
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Kullanıcı detayları ve işlemler
        </Typography>
      </Box>

      {/* Success Message */}
      {successMessage && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {successMessage}
        </Alert>
      )}

      {/* Error Message */}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
        {/* User Information */}
        <Box sx={{ flex: 2 }}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
              <Avatar
                sx={{ width: 80, height: 80, mr: 3, bgcolor: 'primary.main' }}
              >
                <PersonIcon sx={{ fontSize: 40 }} />
              </Avatar>
              <Box sx={{ flexGrow: 1 }}>
                <Typography variant="h5" gutterBottom>
                  {user.firstName} {user.lastName}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, mb: 1 }}>
                  <Chip 
                    label={getRoleLabel(user.role)} 
                    color={getRoleColor(user.role) as any}
                    size="small"
                  />
                  <Chip 
                    label={user.isActive ? 'Aktif' : 'Pasif'} 
                    color={user.isActive ? 'success' : 'default'}
                    size="small"
                  />
                  <Chip 
                    label={user.isApproved ? 'Onaylı' : 'Onay Bekliyor'} 
                    color={user.isApproved ? 'success' : 'warning'}
                    size="small"
                  />
                </Box>
              </Box>
            </Box>

            <Divider sx={{ mb: 3 }} />

            <List>
              <ListItem>
                <ListItemIcon>
                  <EmailIcon />
                </ListItemIcon>
                <ListItemText primary="E-posta" secondary={user.email} />
              </ListItem>
              {user.phone && (
                <ListItem>
                  <ListItemIcon>
                    <PhoneIcon />
                  </ListItemIcon>
                  <ListItemText primary="Telefon" secondary={user.phone} />
                </ListItem>
              )}
              <ListItem>
                <ListItemIcon>
                  <PersonIcon />
                </ListItemIcon>
                <ListItemText 
                  primary="Kayıt Tarihi" 
                  secondary={formatDate(user.createdAt)} 
                />
              </ListItem>
              <ListItem>
                <ListItemIcon>
                  <EditIcon />
                </ListItemIcon>
                <ListItemText 
                  primary="Son Güncelleme" 
                  secondary={formatDate(user.updatedAt)} 
                />
              </ListItem>
            </List>
          </Paper>

          {/* Company Information */}
          {user.company && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <BusinessIcon sx={{ mr: 1 }} />
                Şirket Bilgileri
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <List>
                <ListItem>
                  <ListItemText primary="Şirket Adı" secondary={user.company.companyName} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="Vergi Numarası" secondary={user.company.taxNumber} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="Adres" secondary={user.company.address} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="Sektör" secondary={user.company.sector} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="Çalışan Sayısı" secondary={user.company.employeeCount} />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Onay Durumu" 
                    secondary={
                      <Chip 
                        label={user.company.isApproved ? 'Onaylı' : 'Onay Bekliyor'} 
                        color={user.company.isApproved ? 'success' : 'warning'}
                        size="small"
                      />
                    }
                  />
                </ListItem>
              </List>
            </Paper>
          )}

          {/* Consultant Information */}
          {user.consultant && (
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                <PersonIcon sx={{ mr: 1 }} />
                Danışman Bilgileri
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <List>
                <ListItem>
                  <ListItemText primary="Deneyim" secondary={`${user.consultant.experience} yıl`} />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Uzmanlık Alanları" 
                    secondary={
                      <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 0.5 }}>
                        {user.consultant.specialization.map((spec, index) => (
                          <Chip key={index} label={spec} size="small" variant="outlined" />
                        ))}
                      </Box>
                    }
                  />
                </ListItem>
                {user.consultant.hourlyRate && (
                  <ListItem>
                    <ListItemText primary="Saatlik Ücret" secondary={`₺${user.consultant.hourlyRate}`} />
                  </ListItem>
                )}
                {user.consultant.bio && (
                  <ListItem>
                    <ListItemText primary="Biyografi" secondary={user.consultant.bio} />
                  </ListItem>
                )}
                <ListItem>
                  <ListItemText 
                    primary="Değerlendirme" 
                    secondary={`${user.consultant.rating || 0}/5 (${user.consultant.totalReviews} değerlendirme)`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Onay Durumu" 
                    secondary={
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Chip 
                          label={user.consultant.isApproved ? 'Onaylı' : 'Onay Bekliyor'} 
                          color={user.consultant.isApproved ? 'success' : 'warning'}
                          size="small"
                        />
                        <Chip 
                          label={user.consultant.isVerified ? 'Doğrulanmış' : 'Doğrulanmamış'} 
                          color={user.consultant.isVerified ? 'success' : 'default'}
                          size="small"
                        />
                      </Box>
                    }
                  />
                </ListItem>
              </List>
            </Paper>
          )}

          {/* Member Questions/Tickets - Only show for regular users */}
          {user.role !== 'ADMIN' && user.role !== 'COMPANY' && user.role !== 'CONSULTANT' && (
            <MemberProfile
              user={{
                id: user.id,
                name: `${user.firstName} ${user.lastName}`,
                email: user.email,
                phone: user.phone || '',
                company: user.company?.companyName || '',
                membershipType: 'Standard',
                joinDate: user.createdAt
              }}
            />
          )}
        </Box>

        {/* Credits and Actions */}
        <Box sx={{ flex: 1 }}>
          {/* Credits Card */}
          {user.role === 'COMPANY' && (
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <CreditCardIcon sx={{ mr: 1 }} />
                  Kredi Bilgileri
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Typography variant="h4" color="primary" gutterBottom>
                  {credits?.amount || 0}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Mevcut Kredi
                </Typography>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => setCreditDialogOpen(true)}
                  sx={{ mt: 2 }}
                >
                  Kredi Tanımla
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Credit Transactions */}
          {creditTransactions.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center' }}>
                  <HistoryIcon sx={{ mr: 1 }} />
                  Kredi Geçmişi
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <List dense>
                  {creditTransactions.slice(0, 5).map((transaction) => (
                    <ListItem key={transaction.id}>
                      <ListItemText
                        primary={`${transaction.type === 'CREDIT' ? '+' : '-'}${transaction.amount} kredi`}
                        secondary={
                          <Box>
                            <Typography variant="caption" display="block">
                              {transaction.description || 'Kredi işlemi'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatDate(transaction.createdAt)}
                            </Typography>
                          </Box>
                        }
                      />
                    </ListItem>
                  ))}
                </List>
                {creditTransactions.length > 5 && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    +{creditTransactions.length - 5} daha fazla işlem
                  </Typography>
                )}
              </CardContent>
            </Card>
          )}
        </Box>
      </Box>

      {/* Credit Assign Dialog */}
      <CreditAssignDialog
        open={creditDialogOpen}
        onClose={() => setCreditDialogOpen(false)}
        onAssign={handleAssignCredits}
        loading={creditAssignLoading}
      />
    </Container>
  );
};

export default UserProfile;