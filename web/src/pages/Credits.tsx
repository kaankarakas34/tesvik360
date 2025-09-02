import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Alert,
  CircularProgress
} from '@mui/material';
import { Add, AccountBalanceWallet, History } from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { API_BASE_URL, API_ENDPOINTS } from '../config/api';

interface Credit {
  id: string;
  amount: number;
  usedAmount: number;
  expiresAt: string;
  createdAt: string;
}

interface CreditTransaction {
  id: string;
  type: 'PURCHASE' | 'USAGE';
  amount: number;
  description: string;
  createdAt: string;
}

interface CreditData {
  credits: Credit[];
  totalCredits: number;
}

const Credits: React.FC = () => {
  const { user } = useAuth();
  const [creditData, setCreditData] = useState<CreditData | null>(null);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [purchaseAmount, setPurchaseAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    fetchCredits();
    fetchTransactions();
  }, []);

  const fetchCredits = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}${API_ENDPOINTS.COMPANY.CREDITS}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setCreditData(data.data);
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Krediler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/v1/credits/transactions', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await response.json();
      if (data.success) {
        setTransactions(data.data.transactions);
      }
    } catch (error) {
      console.error('İşlemler yüklenirken hata:', error);
    }
  };

  const handlePurchase = async () => {
    if (!purchaseAmount || !paymentMethod) {
      setError('Lütfen tüm alanları doldurun');
      return;
    }

    setPurchasing(true);
    setError(null);

    try {
      const response = await fetch('/api/v1/credits/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          amount: parseInt(purchaseAmount),
          paymentMethod
        })
      });

      const data = await response.json();
      if (data.success) {
        setSuccess('Kredi satın alma işlemi başarılı!');
        setPurchaseDialogOpen(false);
        setPurchaseAmount('');
        setPaymentMethod('');
        fetchCredits();
        fetchTransactions();
      } else {
        setError(data.message);
      }
    } catch (error) {
      setError('Satın alma işlemi sırasında hata oluştu');
    } finally {
      setPurchasing(false);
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
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom color="primary">
        Kredi Yönetimi
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
          {success}
        </Alert>
      )}

      {/* Credit Summary */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3, mb: 4 }}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <AccountBalanceWallet sx={{ mr: 1, color: 'primary.main' }} />
              <Typography variant="h6">Toplam Kredi</Typography>
            </Box>
            <Typography variant="h3" color="primary.main">
              {creditData?.totalCredits || 0}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Kullanılabilir kredi miktarı
            </Typography>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
              <Typography variant="h6">Kredi Satın Al</Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setPurchaseDialogOpen(true)}
              >
                Satın Al
              </Button>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Danışmanlık hizmetleri için kredi satın alın
            </Typography>
          </CardContent>
        </Card>
      </Box>

      {/* Credit Details */}
      {creditData && creditData.credits.length > 0 && (
        <Card sx={{ mb: 4 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Kredi Detayları
            </Typography>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Miktar</TableCell>
                    <TableCell>Kullanılan</TableCell>
                    <TableCell>Kalan</TableCell>
                    <TableCell>Son Kullanma</TableCell>
                    <TableCell>Durum</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {creditData.credits.map((credit) => {
                    const remaining = credit.amount - credit.usedAmount;
                    const isExpired = new Date(credit.expiresAt) < new Date();
                    return (
                      <TableRow key={credit.id}>
                        <TableCell>{credit.amount}</TableCell>
                        <TableCell>{credit.usedAmount}</TableCell>
                        <TableCell>{remaining}</TableCell>
                        <TableCell>{formatDate(credit.expiresAt)}</TableCell>
                        <TableCell>
                          <Chip
                            label={isExpired ? 'Süresi Dolmuş' : remaining > 0 ? 'Aktif' : 'Tüketilmiş'}
                            color={isExpired ? 'error' : remaining > 0 ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Transaction History */}
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <History sx={{ mr: 1, color: 'primary.main' }} />
            <Typography variant="h6">İşlem Geçmişi</Typography>
          </Box>
          {transactions.length > 0 ? (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Tarih</TableCell>
                    <TableCell>Tip</TableCell>
                    <TableCell>Miktar</TableCell>
                    <TableCell>Açıklama</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>{formatDate(transaction.createdAt)}</TableCell>
                      <TableCell>
                        <Chip
                          label={transaction.type === 'PURCHASE' ? 'Satın Alma' : 'Kullanım'}
                          color={transaction.type === 'PURCHASE' ? 'success' : 'warning'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography
                          color={transaction.amount > 0 ? 'success.main' : 'error.main'}
                          fontWeight="bold"
                        >
                          {transaction.amount > 0 ? '+' : ''}{transaction.amount}
                        </Typography>
                      </TableCell>
                      <TableCell>{transaction.description}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Typography color="text.secondary">
              Henüz işlem geçmişi bulunmuyor.
            </Typography>
          )}
        </CardContent>
      </Card>

      {/* Purchase Dialog */}
      <Dialog open={purchaseDialogOpen} onClose={() => setPurchaseDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Kredi Satın Al</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Kredi Miktarı"
              type="number"
              value={purchaseAmount}
              onChange={(e) => setPurchaseAmount(e.target.value)}
              sx={{ mb: 2 }}
              inputProps={{ min: 1 }}
            />
            <FormControl fullWidth>
              <InputLabel>Ödeme Yöntemi</InputLabel>
              <Select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                label="Ödeme Yöntemi"
              >
                <MenuItem value="credit_card">Kredi Kartı</MenuItem>
                <MenuItem value="bank_transfer">Banka Havalesi</MenuItem>
                <MenuItem value="paypal">PayPal</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPurchaseDialogOpen(false)}>İptal</Button>
          <Button
            onClick={handlePurchase}
            variant="contained"
            disabled={purchasing}
          >
            {purchasing ? <CircularProgress size={20} /> : 'Satın Al'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Credits;