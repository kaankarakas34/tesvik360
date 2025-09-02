import React, { useState } from 'react';
import {
  Box,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Alert,
  Pagination,
  TextField,
  InputAdornment
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Check as CheckIcon,
  Close as CloseIcon,
  Visibility as VisibilityIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon
} from '@mui/icons-material';
import { Application } from '../../hooks/useAdminData';

interface ApplicationManagementProps {
  applications: Application[];
  loading: boolean;
  onUpdateApplicationStatus: (applicationId: number, status: string) => Promise<void>;
}

const ApplicationManagement: React.FC<ApplicationManagementProps> = ({
  applications,
  loading,
  onUpdateApplicationStatus
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const applicationsPerPage = 10;

  // Filter applications based on search and status
  const filteredApplications = applications.filter(app => {
    const matchesSearch = 
      app.companyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.incentiveType.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || app.status.toLowerCase() === statusFilter.toLowerCase();
    
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredApplications.length / applicationsPerPage);
  const startIndex = (currentPage - 1) * applicationsPerPage;
  const currentApplications = filteredApplications.slice(startIndex, startIndex + applicationsPerPage);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, application: Application) => {
    setAnchorEl(event.currentTarget);
    setSelectedApplication(application);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedApplication(null);
  };

  const handleStatusChange = async (status: string) => {
    if (!selectedApplication) return;
    
    setActionLoading(true);
    setError(null);
    
    try {
      await onUpdateApplicationStatus(selectedApplication.id, status);
      handleMenuClose();
    } catch (error) {
      setError('Başvuru durumu güncellenirken hata oluştu.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewDetails = () => {
    setDetailDialogOpen(true);
    handleMenuClose();
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
      case 'onaylandı':
        return 'success';
      case 'pending':
      case 'beklemede':
        return 'warning';
      case 'rejected':
      case 'reddedildi':
        return 'error';
      case 'under_review':
      case 'inceleniyor':
        return 'info';
      default:
        return 'default';
    }
  };

  const getIncentiveTypeColor = (type: string) => {
    switch (type.toLowerCase()) {
      case 'ar-ge':
      case 'arge':
        return 'primary';
      case 'istihdam':
        return 'secondary';
      case 'yatırım':
        return 'success';
      case 'ihracat':
        return 'info';
      default:
        return 'default';
    }
  };

  const formatAmount = (amount?: number) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <Typography>Başvurular yükleniyor...</Typography>
      </Box>
    );
  }

  return (
    <Box>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}
      
      {/* Search and Filter */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
        <TextField
          placeholder="Şirket, başvuran veya teşvik türü ara..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
          sx={{ flexGrow: 1 }}
        />
        <TextField
          select
          label="Durum Filtresi"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          sx={{ minWidth: 150 }}
          SelectProps={{
            native: true,
          }}
        >
          <option value="all">Tümü</option>
          <option value="pending">Beklemede</option>
          <option value="under_review">İnceleniyor</option>
          <option value="approved">Onaylandı</option>
          <option value="rejected">Reddedildi</option>
        </TextField>
      </Box>
      
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Şirket</TableCell>
              <TableCell>Başvuran</TableCell>
              <TableCell>Teşvik Türü</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell>Miktar</TableCell>
              <TableCell>Başvuru Tarihi</TableCell>
              <TableCell align="right">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {currentApplications.map((application) => (
              <TableRow key={application.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {application.companyName}
                  </Typography>
                </TableCell>
                <TableCell>{application.applicantName}</TableCell>
                <TableCell>
                  <Chip
                    label={application.incentiveType}
                    color={getIncentiveTypeColor(application.incentiveType) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={application.status}
                    color={getStatusColor(application.status) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {formatAmount(application.amount)}
                  </Typography>
                </TableCell>
                <TableCell>
                  {new Date(application.submittedAt).toLocaleDateString('tr-TR')}
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    onClick={(e) => handleMenuOpen(e, application)}
                    disabled={actionLoading}
                  >
                    <MoreVertIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={(_, page) => setCurrentPage(page)}
            color="primary"
          />
        </Box>
      )}

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={handleViewDetails}>
          <VisibilityIcon sx={{ mr: 1 }} fontSize="small" />
          Detayları Görüntüle
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('under_review')}>
          <FilterListIcon sx={{ mr: 1 }} fontSize="small" />
          İncelemeye Al
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('approved')}>
          <CheckIcon sx={{ mr: 1 }} fontSize="small" />
          Onayla
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('rejected')} sx={{ color: 'error.main' }}>
          <CloseIcon sx={{ mr: 1 }} fontSize="small" />
          Reddet
        </MenuItem>
      </Menu>

      {/* Detail Dialog */}
      <Dialog 
        open={detailDialogOpen} 
        onClose={() => setDetailDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Başvuru Detayları</DialogTitle>
        <DialogContent>
          {selectedApplication && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                {selectedApplication.companyName}
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 2 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Başvuran
                  </Typography>
                  <Typography variant="body1">
                    {selectedApplication.applicantName}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Teşvik Türü
                  </Typography>
                  <Typography variant="body1">
                    {selectedApplication.incentiveType}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Durum
                  </Typography>
                  <Chip
                    label={selectedApplication.status}
                    color={getStatusColor(selectedApplication.status) as any}
                    size="small"
                  />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Miktar
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {formatAmount(selectedApplication.amount)}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Başvuru Tarihi
                  </Typography>
                  <Typography variant="body1">
                    {new Date(selectedApplication.submittedAt).toLocaleDateString('tr-TR')}
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialogOpen(false)}>Kapat</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ApplicationManagement;