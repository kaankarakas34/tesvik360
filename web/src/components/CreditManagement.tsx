import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Typography,
  Button,
  LinearProgress,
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
  IconButton,
  Tooltip,
  Alert,
  Avatar,
  Divider
} from '@mui/material';
import {
  CreditCard,
  Add,
  History,
  TrendingUp,
  AccountBalance,
  ShoppingCart,
  Refresh,
  Download,
  Info
} from '@mui/icons-material';
import { useCredit } from '../hooks/useCredit';
import { CREDIT_PRICES } from '../../../shared/src/constants';

interface CreditManagementProps {
  onClose?: () => void;
}

const CreditManagement: React.FC<CreditManagementProps> = ({ onClose }) => {
  const {
    creditBalance,
    transactions,
    loading,
    error,
    fetchCreditBalance,
    fetchTransactions,
    purchaseCredits,
    totalCredits
  } = useCredit();

  const [purchaseDialogOpen, setPurchaseDialogOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [customAmount, setCustomAmount] = useState('');

  const creditPackages = [
    { id: 'single', name: '1 Kredi', credits: 1, price: CREDIT_PRICES.SINGLE_CREDIT, discount: 0 },
    { id: 'pack_5', name: '5 Kredi Paketi', credits: 5, price: CREDIT_PRICES.CREDIT_PACK_5, discount: 10 },
    { id: 'pack_10', name: '10 Kredi Paketi', credits: 10, price: CREDIT_PRICES.CREDIT_PACK_10, discount: 15 },
    { id: 'pack_25', name: '25 Kredi Paketi', credits: 25, price: CREDIT_PRICES.CREDIT_PACK_25, discount: 20 },
    { id: 'custom', name: 'Özel Miktar', credits: 0, price: 0, discount: 0 }
  ];

  const getTransactionTypeColor = (type: string) => {
    switch (type) {
      case 'PURCHASE': return 'success';
      case 'USE': return 'warning';
      case 'REFUND': return 'info';
      case 'BONUS': return 'secondary';
      default: return 'default';
    }
  };

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case 'PURCHASE': return 'Satın Alma';
      case 'USE': return 'Kullanım';
      case 'REFUND': return 'İade';
      case 'BONUS': return 'Bonus';
      default: return type;
    }
  };

  const handlePurchase = async () => {
    let amount = 0;
    
    if (selectedPackage === 'custom') {
      amount = parseInt(customAmount);
    } else {
      const pkg = creditPackages.find(p => p.id === selectedPackage);
      amount = pkg?.credits || 0;
    }

    if (amount > 0) {
      const success = await purchaseCredits(amount, paymentMethod);
      if (success) {
        setPurchaseDialogOpen(false);
        setSelectedPackage('');
        setCustomAmount('');
      }
    }
  };

  const getSelectedPackagePrice = () => {
    if (selectedPackage === 'custom') {
      return parseInt(customAmount) * CREDIT_PRICES.SINGLE_CREDIT;
    }
    const pkg = creditPackages.find(p => p.id === selectedPackage);
    return pkg?.price || 0;
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CreditCard color="primary" />
          Kredi Yönetimi
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            onClick={() => { fetchCreditBalance(); fetchTransactions(); }}
            sx={{
              backgroundColor: '#4CAF50',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              padding: '10px 20px',
              fontWeight: 600,
              textTransform: 'none',
              boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
              transition: 'all 0.3s ease',
              '&:hover': {
                backgroundColor: '#45a049',
                transform: 'translateY(-2px)',
                boxShadow: '0 6px 16px rgba(76, 175, 80, 0.4)'
              }
            }}
            startIcon={<Refresh />}
          >
            Yenile
          </Button>

        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading && <LinearProgress sx={{ mb: 3 }} />}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' }, gap: 3 }}>
        {/* Credit Balance Overview */}
        <Box>
          <Card>
            <CardHeader
              title="Kredi Bakiyesi"
              avatar={
                <Avatar sx={{ bgcolor: 'primary.main' }}>
                  <AccountBalance />
                </Avatar>
              }
            />
            <CardContent>
              <Typography variant="h3" color="primary" gutterBottom>
                {totalCredits.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Toplam Kullanılabilir Kredi
              </Typography>
              
              <Divider sx={{ my: 2 }} />
              
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {creditBalance?.credits.map((credit, index) => {
                  const remaining = credit.amount - credit.usedAmount;
                  const percentage = (remaining / credit.amount) * 100;
                  
                  return (
                    <Box key={credit.id}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">
                          Kredi #{index + 1}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {remaining}/{credit.amount}
                        </Typography>
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={percentage}
                        sx={{ height: 6, borderRadius: 3 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        Son kullanma: {new Date(credit.expiresAt).toLocaleDateString('tr-TR')}
                      </Typography>
                    </Box>
                  );
                })}
              </Box>
            </CardContent>
          </Card>
        </Box>

        {/* Quick Stats */}
        <Box>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr 1fr' }, gap: 2 }}>
            <Box>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: 'success.main' }}>
                      <TrendingUp />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {creditBalance?.credits.reduce((sum, c) => sum + c.amount, 0) || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Toplam Satın Alınan
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Box>
            
            <Box>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: 'warning.main' }}>
                      <ShoppingCart />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {creditBalance?.credits.reduce((sum, c) => sum + c.usedAmount, 0) || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Toplam Kullanılan
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Box>
            
            <Box>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: 'info.main' }}>
                      <History />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        {transactions.length}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Toplam İşlem
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Box>
          </Box>

          {/* Recent Transactions */}
          <Card sx={{ mt: 2 }}>
            <CardHeader
              title="Son İşlemler"
              action={
                <Button
                  size="small"
                  startIcon={<Download />}
                  onClick={() => fetchTransactions(1, 50)}
                >
                  Tümünü Gör
                </Button>
              }
            />
            <CardContent>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>Tarih</TableCell>
                      <TableCell>Tür</TableCell>
                      <TableCell>Miktar</TableCell>
                      <TableCell>Açıklama</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {transactions.slice(0, 5).map((transaction) => (
                      <TableRow key={transaction.id}>
                        <TableCell>
                          {new Date(transaction.createdAt).toLocaleDateString('tr-TR')}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={getTransactionTypeLabel(transaction.type)}
                            color={getTransactionTypeColor(transaction.type) as any}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography
                            color={transaction.type === 'USE' ? 'error' : 'success'}
                            fontWeight="medium"
                          >
                            {transaction.type === 'USE' ? '-' : '+'}{transaction.amount}
                          </Typography>
                        </TableCell>
                        <TableCell>{transaction.description}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Box>
      </Box>

      {/* Purchase Dialog */}
      <Dialog open={purchaseDialogOpen} onClose={() => setPurchaseDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CreditCard />
            Kredi Satın Al
          </Box>
        </DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1 }}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Kredi Paketleri
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' }, gap: 2 }}>
                {creditPackages.map((pkg) => (
                  <Box key={pkg.id}>
                    <Card
                      sx={{
                        cursor: 'pointer',
                        border: selectedPackage === pkg.id ? 2 : 1,
                        borderColor: selectedPackage === pkg.id ? 'primary.main' : 'divider',
                        '&:hover': { borderColor: 'primary.main' }
                      }}
                      onClick={() => setSelectedPackage(pkg.id)}
                    >
                      <CardContent>
                        <Typography variant="h6" gutterBottom>
                          {pkg.name}
                        </Typography>
                        {pkg.id !== 'custom' ? (
                          <>
                            <Typography variant="h4" color="primary">
                              {pkg.credits}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Kredi
                            </Typography>
                            <Typography variant="h6" sx={{ mt: 1 }}>
                              {pkg.price.toLocaleString()} TL
                            </Typography>
                            {pkg.discount > 0 && (
                              <Chip
                                label={`%${pkg.discount} İndirim`}
                                color="success"
                                size="small"
                                sx={{ mt: 1 }}
                              />
                            )}
                          </>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            İstediğiniz miktarı belirleyin
                          </Typography>
                        )}
                      </CardContent>
                    </Card>
                  </Box>
                ))}
              </Box>
            </Box>

            {selectedPackage === 'custom' && (
              <Box>
                <TextField
                  fullWidth
                  label="Kredi Miktarı"
                  type="number"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  inputProps={{ min: 1 }}
                />
              </Box>
            )}

            {selectedPackage && (
              <>
                <Box>
                  <FormControl fullWidth>
                    <InputLabel>Ödeme Yöntemi</InputLabel>
                    <Select
                      value={paymentMethod}
                      label="Ödeme Yöntemi"
                      onChange={(e) => setPaymentMethod(e.target.value)}
                    >
                      <MenuItem value="credit_card">Kredi Kartı</MenuItem>
                      <MenuItem value="bank_transfer">Banka Havalesi</MenuItem>
                      <MenuItem value="paypal">PayPal</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                <Box>
                  <Alert severity="info" icon={<Info />}>
                    <Typography variant="body2">
                      <strong>Toplam Tutar:</strong> {getSelectedPackagePrice().toLocaleString()} TL
                    </Typography>
                    {selectedPackage !== 'custom' && (
                      <Typography variant="body2">
                        <strong>Kredi Miktarı:</strong> {selectedPackage === 'custom' ? customAmount : creditPackages.find(p => p.id === selectedPackage)?.credits} kredi
                      </Typography>
                    )}
                  </Alert>
                </Box>
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPurchaseDialogOpen(false)}>İptal</Button>
          <Button
            variant="contained"
            onClick={handlePurchase}
            disabled={!selectedPackage || (selectedPackage === 'custom' && !customAmount)}
          >
            Satın Al
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CreditManagement;