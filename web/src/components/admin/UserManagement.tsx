import React, { useState, useEffect } from 'react';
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
  TextField,
  Typography,
  Alert,
  Pagination,
  Tabs,
  Tab,
  Card,
  CardContent,
  Avatar,
  LinearProgress,
  Rating,
  FormControl,
  InputLabel,
  Select,
  InputAdornment
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  AccountBalance as AccountBalanceIcon,
  Visibility as ViewIcon,
  Visibility as VisibilityIcon,
  Check as ApproveIcon,
  Check as CheckIcon,
  Close as RejectIcon,
  Close as CloseIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  School as EducationIcon,
  Work as ExperienceIcon,
  Search as SearchIcon,
  FilterList as FilterListIcon
} from '@mui/icons-material';
import { User, Application } from '../../hooks/useAdminData';

interface ConsultantApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  education: string;
  experience: string;
  specialization: string[];
  cv: string;
  coverLetter: string;
  status: 'pending' | 'reviewing' | 'approved' | 'rejected';
  rating?: number;
  notes?: string;
  appliedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

interface UserManagementProps {
  users: User[];
  userApplications: Application[];
  loading: boolean;
  onUpdateUserStatus: (userId: number, status: string) => Promise<void>;
  onDeleteUser: (userId: number) => Promise<void>;
  onAddCredits: (userId: number, amount: number) => Promise<void>;
  onUpdateApplicationStatus: (applicationId: number, status: string) => Promise<void>;
}

const UserManagement: React.FC<UserManagementProps> = ({
  users,
  userApplications,
  loading,
  onUpdateUserStatus,
  onDeleteUser,
  onAddCredits,
  onUpdateApplicationStatus
}) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [creditDialogOpen, setCreditDialogOpen] = useState(false);
  const [creditAmount, setCreditAmount] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTab, setCurrentTab] = useState(0);
  
  // Danışman başvuruları için state'ler
  const [consultantApplications, setConsultantApplications] = useState<ConsultantApplication[]>([]);
  const [openApplicationDialog, setOpenApplicationDialog] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<ConsultantApplication | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [rating, setRating] = useState<number | null>(null);
  
  // Başvuru yönetimi için state'ler
  const [applicationAnchorEl, setApplicationAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedAppApplication, setSelectedAppApplication] = useState<Application | null>(null);
  const [applicationDetailDialogOpen, setApplicationDetailDialogOpen] = useState(false);
  const [applicationCurrentPage, setApplicationCurrentPage] = useState(1);
  const [applicationSearchTerm, setApplicationSearchTerm] = useState('');
  const [applicationStatusFilter, setApplicationStatusFilter] = useState('all');

  const usersPerPage = 10;
  const totalPages = Math.ceil(users.length / usersPerPage);
  const startIndex = (currentPage - 1) * usersPerPage;
  const currentUsers = users.slice(startIndex, startIndex + usersPerPage);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, user: User) => {
    setAnchorEl(event.currentTarget);
    setSelectedUser(user);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUser(null);
  };

  const handleStatusChange = async (status: string) => {
    if (!selectedUser) return;
    
    setActionLoading(true);
    setError(null);
    
    try {
      await onUpdateUserStatus(selectedUser.id, status);
      handleMenuClose();
    } catch (error) {
      setError('Kullanıcı durumu güncellenirken hata oluştu.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    
    setActionLoading(true);
    setError(null);
    
    try {
      await onDeleteUser(selectedUser.id);
      setDeleteDialogOpen(false);
      handleMenuClose();
    } catch (error) {
      setError('Kullanıcı silinirken hata oluştu.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddCredits = async () => {
    if (!selectedUser || !creditAmount) return;
    
    const amount = parseFloat(creditAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Geçerli bir kredi miktarı giriniz.');
      return;
    }
    
    setActionLoading(true);
    setError(null);
    
    try {
      await onAddCredits(selectedUser.id, amount);
      setCreditDialogOpen(false);
      setCreditAmount('');
      handleMenuClose();
    } catch (error) {
      setError('Kredi eklenirken hata oluştu.');
    } finally {
      setActionLoading(false);
    }
  };

  const getUserStatus = (user: User) => {
    if (!user.isApproved) {
      return 'Onay Bekliyor';
    }
    if (!user.isActive) {
      return 'Pasif';
    }
    return 'Aktif';
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'aktif':
      case 'active':
        return 'success';
      case 'pasif':
      case 'inactive':
        return 'default';
      case 'onay bekliyor':
      case 'pending':
        return 'warning';
      case 'suspended':
      case 'askıya alınmış':
        return 'error';
      default:
        return 'default';
    }
  };

  const getRoleColor = (role: string) => {
    switch (role.toLowerCase()) {
      case 'admin':
        return 'error';
      case 'user':
      case 'kullanıcı':
        return 'primary';
      case 'moderator':
      case 'moderatör':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Mock danışman başvuruları verisi
  useEffect(() => {
    setConsultantApplications([
      {
        id: '1',
        name: 'Dr. Mehmet Özkan',
        email: 'mehmet.ozkan@email.com',
        phone: '+90 555 123 4567',
        education: 'İstanbul Üniversitesi - İşletme Doktora',
        experience: '15 yıl danışmanlık deneyimi',
        specialization: ['Teşvik Danışmanlığı', 'Proje Yönetimi', 'Mali Müşavirlik'],
        cv: 'mehmet_ozkan_cv.pdf',
        coverLetter: 'Uzun yıllardır teşvik danışmanlığı alanında çalışıyorum. Şirketinizde deneyimlerimi paylaşmak istiyorum.',
        status: 'pending',
        appliedAt: '2024-01-15'
      },
      {
        id: '2',
        name: 'Ayşe Kaya',
        email: 'ayse.kaya@email.com',
        phone: '+90 555 987 6543',
        education: 'ODTÜ - Endüstri Mühendisliği Yüksek Lisans',
        experience: '8 yıl proje danışmanlığı',
        specialization: ['AR-GE Projeleri', 'Teknoloji Transferi', 'İnovasyon Yönetimi'],
        cv: 'ayse_kaya_cv.pdf',
        coverLetter: 'AR-GE ve inovasyon alanında uzmanım. Teknoloji şirketlerine danışmanlık vermek istiyorum.',
        status: 'reviewing',
        rating: 4,
        notes: 'Güçlü teknik geçmiş, AR-GE alanında deneyimli',
        appliedAt: '2024-01-12',
        reviewedAt: '2024-01-16',
        reviewedBy: 'Admin Kullanıcı'
      },
      {
        id: '3',
        name: 'Can Demir',
        email: 'can.demir@email.com',
        phone: '+90 555 456 7890',
        education: 'Boğaziçi Üniversitesi - Ekonomi Lisans',
        experience: '5 yıl finansal danışmanlık',
        specialization: ['Finansal Planlama', 'Yatırım Danışmanlığı', 'Risk Yönetimi'],
        cv: 'can_demir_cv.pdf',
        coverLetter: 'Finansal danışmanlık alanında uzmanım. KOBİlere destek olmak istiyorum.',
        status: 'approved',
        rating: 5,
        notes: 'Mükemmel referanslar, hemen başlayabilir',
        appliedAt: '2024-01-10',
        reviewedAt: '2024-01-14',
        reviewedBy: 'Admin Kullanıcı'
      }
    ]);
  }, []);

  const handleViewApplication = (application: ConsultantApplication) => {
    setSelectedApplication(application);
    setRating(application.rating || null);
    setReviewNotes(application.notes || '');
    setOpenApplicationDialog(true);
  };

  const handleUpdateApplicationStatus = (status: ConsultantApplication['status']) => {
    if (!selectedApplication) return;
    
    setConsultantApplications(prev => prev.map(app => 
      app.id === selectedApplication.id 
        ? { 
            ...app, 
            status,
            rating: rating || undefined,
            notes: reviewNotes,
            reviewedAt: new Date().toISOString().split('T')[0],
            reviewedBy: 'Admin Kullanıcı'
          }
        : app
    ));
    
    setOpenApplicationDialog(false);
    setSelectedApplication(null);
    setRating(null);
    setReviewNotes('');
  };

  const getApplicationStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
      case 'beklemede':
        return 'warning';
      case 'reviewing':
      case 'inceleniyor':
        return 'info';
      case 'approved':
      case 'onaylandı':
        return 'success';
      case 'rejected':
      case 'reddedildi':
        return 'error';
      default:
        return 'default';
    }
  };

  const getStatusLabel = (status: ConsultantApplication['status']) => {
    switch (status) {
      case 'pending': return 'Beklemede';
      case 'reviewing': return 'İnceleniyor';
      case 'approved': return 'Onaylandı';
      case 'rejected': return 'Reddedildi';
      default: return status;
    }
  };

  const filteredApplications = consultantApplications.filter(app => {
    const matchesStatus = filterStatus === 'all' || app.status === filterStatus;
    const matchesSearch = app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.specialization.some(spec => spec.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const getProgressValue = (status: ConsultantApplication['status']) => {
    switch (status) {
      case 'pending': return 25;
      case 'reviewing': return 50;
      case 'approved': return 100;
      case 'rejected': return 100;
      default: return 0;
    }
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  // Başvuru yönetimi fonksiyonları
  const applicationsPerPage = 10;

  const getFilteredApplications = () => {
    return userApplications.filter(app => {
      const matchesSearch = 
        app.companyName.toLowerCase().includes(applicationSearchTerm.toLowerCase()) ||
        app.applicantName.toLowerCase().includes(applicationSearchTerm.toLowerCase()) ||
        app.incentiveType.toLowerCase().includes(applicationSearchTerm.toLowerCase());
      
      const matchesStatus = applicationStatusFilter === 'all' || app.status.toLowerCase() === applicationStatusFilter.toLowerCase();
      
      return matchesSearch && matchesStatus;
    });
  };

  const getApplicationTotalPages = () => {
    return Math.ceil(getFilteredApplications().length / applicationsPerPage);
  };

  const getCurrentApplications = () => {
    const filtered = getFilteredApplications();
    const startIndex = (applicationCurrentPage - 1) * applicationsPerPage;
    return filtered.slice(startIndex, startIndex + applicationsPerPage);
  };

  const handleApplicationMenuOpen = (event: React.MouseEvent<HTMLElement>, application: Application) => {
    setApplicationAnchorEl(event.currentTarget);
    setSelectedAppApplication(application);
  };

  const handleApplicationMenuClose = () => {
    setApplicationAnchorEl(null);
    setSelectedAppApplication(null);
  };

  const handleApplicationStatusChange = async (status: string) => {
    if (!selectedAppApplication) return;
    
    setActionLoading(true);
    setError(null);
    
    try {
      await onUpdateApplicationStatus(selectedAppApplication.id, status);
      handleApplicationMenuClose();
    } catch (error) {
      setError('Başvuru durumu güncellenirken hata oluştu.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleApplicationViewDetails = () => {
    setApplicationDetailDialogOpen(true);
    handleApplicationMenuClose();
  };

  const getApplicationIncentiveTypeColor = (type: string) => {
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

  const formatApplicationAmount = (amount?: number) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <Typography>Kullanıcılar yükleniyor...</Typography>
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

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={currentTab} onChange={handleTabChange} aria-label="user management tabs">
          <Tab label="Kullanıcılar" />
          <Tab label="Danışman Başvuruları" />
          <Tab label="Başvuru Yönetimi" />
        </Tabs>
      </Box>

      {/* Kullanıcılar Sekmesi */}
      {currentTab === 0 && (
        <>
        <TableContainer component={Paper} sx={{ mb: 3 }}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Kullanıcı</TableCell>
                <TableCell>E-posta</TableCell>
                <TableCell>Rol</TableCell>
                <TableCell>Durum</TableCell>
                <TableCell>Kayıt Tarihi</TableCell>
                <TableCell align="right">İşlemler</TableCell>
              </TableRow>
            </TableHead>
          <TableBody>
            {currentUsers.map((user) => (
              <TableRow key={user.id} hover>
                <TableCell>
                  <Typography variant="body2" fontWeight="medium">
                    {user.firstName} {user.lastName}
                  </Typography>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  <Chip
                    label={user.role}
                    color={getRoleColor(user.role) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={getUserStatus(user)}
                    color={getStatusColor(getUserStatus(user)) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {new Date(user.createdAt).toLocaleDateString('tr-TR')}
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    onClick={(e) => handleMenuOpen(e, user)}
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
        </>      )}

      {/* Başvuru Yönetimi Sekmesi */}
      {currentTab === 2 && (
        <>
          {/* Search and Filter */}
          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <TextField
              placeholder="Şirket, başvuran veya teşvik türü ara..."
              value={applicationSearchTerm}
              onChange={(e) => setApplicationSearchTerm(e.target.value)}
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
              value={applicationStatusFilter}
              onChange={(e) => setApplicationStatusFilter(e.target.value)}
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
                {getCurrentApplications().map((application) => (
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
                        color={getApplicationIncentiveTypeColor(application.incentiveType) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={application.status}
                        color={getApplicationStatusColor(application.status) as any}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" fontWeight="medium">
                        {formatApplicationAmount(application.amount)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {new Date(application.submittedAt).toLocaleDateString('tr-TR')}
                    </TableCell>
                    <TableCell align="right">
                      <IconButton
                        onClick={(e) => handleApplicationMenuOpen(e, application)}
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

          {getApplicationTotalPages() > 1 && (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
              <Pagination
                count={getApplicationTotalPages()}
                page={applicationCurrentPage}
                onChange={(_, page) => setApplicationCurrentPage(page)}
                color="primary"
              />
            </Box>
          )}
        </>
      )}

      {/* Danışman Başvuruları Sekmesi */}
      {currentTab === 1 && (
        <>
          {/* Filters */}
          <Paper sx={{ p: 2, mb: 3 }}>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexDirection: { xs: 'column', md: 'row' } }}>
              <Box sx={{ flex: 1 }}>
                <TextField
                  fullWidth
                  placeholder="Başvuru ara..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <FormControl fullWidth>
                  <InputLabel>Durum</InputLabel>
                  <Select
                    value={filterStatus}
                    label="Durum"
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <MenuItem value="all">Tümü</MenuItem>
                    <MenuItem value="pending">Beklemede</MenuItem>
                    <MenuItem value="reviewing">İnceleniyor</MenuItem>
                    <MenuItem value="approved">Onaylandı</MenuItem>
                    <MenuItem value="rejected">Reddedildi</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>
          </Paper>

          {/* Applications List */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 2 }}>
            {filteredApplications.map((application) => (
              <Box key={application.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <CardContent sx={{ flexGrow: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                          <PersonIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="h6" component="h3">
                            {application.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {application.email}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                         size="small"
                         label={getStatusLabel(application.status)}
                         color={getApplicationStatusColor(application.status)}
                       />
                    </Box>
                    
                    <LinearProgress 
                      variant="determinate" 
                      value={getProgressValue(application.status)} 
                      sx={{ mb: 2 }}
                    />
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <EducationIcon sx={{ mr: 1, fontSize: 16 }} />
                        {application.education}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <ExperienceIcon sx={{ mr: 1, fontSize: 16 }} />
                        {application.experience}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ display: 'flex', gap: 0.5, mb: 2, flexWrap: 'wrap' }}>
                      {application.specialization.map((spec, index) => (
                        <Chip
                          key={index}
                          size="small"
                          label={spec}
                          variant="outlined"
                          color="primary"
                        />
                      ))}
                    </Box>
                    
                    {application.rating && (
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        <Rating value={application.rating} readOnly size="small" />
                        <Typography variant="caption" sx={{ ml: 1 }}>
                          ({application.rating}/5)
                        </Typography>
                      </Box>
                    )}
                    
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                      Başvuru Tarihi: {application.appliedAt}
                    </Typography>
                    
                    {application.reviewedAt && (
                      <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                        İnceleme Tarihi: {application.reviewedAt}
                      </Typography>
                    )}
                  </CardContent>
                  
                  <Box sx={{ p: 2, pt: 0 }}>
                    <Button
                      fullWidth
                      variant="outlined"
                      startIcon={<ViewIcon />}
                      onClick={() => handleViewApplication(application)}
                    >
                      Detayları Görüntüle
                    </Button>
                  </Box>
                </Card>
              </Box>
            ))}
          </Box>
        </>
      )}

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => handleStatusChange('approved')}>
          <EditIcon sx={{ mr: 1 }} fontSize="small" />
          Onayla
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('active')}>
          <EditIcon sx={{ mr: 1 }} fontSize="small" />
          Aktif Yap
        </MenuItem>
        <MenuItem onClick={() => handleStatusChange('inactive')}>
          <EditIcon sx={{ mr: 1 }} fontSize="small" />
          Pasif Yap
        </MenuItem>
        <MenuItem onClick={() => setCreditDialogOpen(true)}>
          <AccountBalanceIcon sx={{ mr: 1 }} fontSize="small" />
          Kredi Ekle
        </MenuItem>
        <MenuItem onClick={() => setDeleteDialogOpen(true)} sx={{ color: 'error.main' }}>
          <DeleteIcon sx={{ mr: 1 }} fontSize="small" />
          Sil
        </MenuItem>
      </Menu>

      {/* Credit Dialog */}
      <Dialog open={creditDialogOpen} onClose={() => setCreditDialogOpen(false)}>
        <DialogTitle>Kredi Ekle</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Kredi Miktarı"
            type="number"
            fullWidth
            variant="outlined"
            value={creditAmount}
            onChange={(e) => setCreditAmount(e.target.value)}
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreditDialogOpen(false)}>İptal</Button>
          <Button onClick={handleAddCredits} variant="contained" disabled={actionLoading}>
            Ekle
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Kullanıcıyı Sil</DialogTitle>
        <DialogContent>
          <Typography>
            {selectedUser?.firstName} {selectedUser?.lastName} kullanıcısını silmek istediğinizden emin misiniz?
            Bu işlem geri alınamaz.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>İptal</Button>
          <Button onClick={handleDeleteUser} color="error" variant="contained" disabled={actionLoading}>
            Sil
          </Button>
        </DialogActions>
      </Dialog>

      {/* Application Detail Dialog */}
      <Dialog open={openApplicationDialog} onClose={() => setOpenApplicationDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Danışman Başvuru Detayı: {selectedApplication?.name}
        </DialogTitle>
        <DialogContent>
          {selectedApplication && (
            <Box sx={{ pt: 1 }}>
              <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" gutterBottom>Kişisel Bilgiler</Typography>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Ad Soyad</Typography>
                    <Typography variant="body1">{selectedApplication.name}</Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">E-posta</Typography>
                    <Typography variant="body1">{selectedApplication.email}</Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Telefon</Typography>
                    <Typography variant="body1">{selectedApplication.phone}</Typography>
                  </Box>
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" gutterBottom>Profesyonel Bilgiler</Typography>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Eğitim</Typography>
                    <Typography variant="body1">{selectedApplication.education}</Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Deneyim</Typography>
                    <Typography variant="body1">{selectedApplication.experience}</Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Uzmanlık Alanları</Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 1 }}>
                      {selectedApplication.specialization.map((spec, index) => (
                        <Chip key={index} label={spec} size="small" color="primary" />
                      ))}
                    </Box>
                  </Box>
                </Box>
              </Box>
                
              <Box sx={{ mt: 3 }}>
                <Typography variant="h6" gutterBottom>Ön Yazı</Typography>
                <Typography variant="body1" sx={{ mb: 3 }}>
                  {selectedApplication.coverLetter}
                </Typography>
                
                <Typography variant="h6" gutterBottom>Değerlendirme</Typography>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Puan
                  </Typography>
                  <Rating
                    value={rating}
                    onChange={(event, newValue) => setRating(newValue)}
                  />
                </Box>
                
                <TextField
                  fullWidth
                  label="Değerlendirme Notları"
                  multiline
                  rows={3}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Başvuru hakkında notlarınızı yazın..."
                />
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenApplicationDialog(false)} color="inherit">
            İptal
          </Button>
          <Button 
            onClick={() => handleUpdateApplicationStatus('reviewing')} 
            color="primary" 
            variant="outlined"
            startIcon={<EditIcon />}
          >
            İncelemeye Al
          </Button>
          <Button 
            onClick={() => handleUpdateApplicationStatus('approved')} 
            color="success" 
            variant="contained"
            startIcon={<ApproveIcon />}
          >
            Onayla
          </Button>
          <Button 
            onClick={() => handleUpdateApplicationStatus('rejected')} 
            color="error" 
            variant="contained"
            startIcon={<RejectIcon />}
          >
            Reddet
          </Button>
        </DialogActions>
      </Dialog>

      {/* Application Action Menu */}
      <Menu
        anchorEl={applicationAnchorEl}
        open={Boolean(applicationAnchorEl)}
        onClose={handleApplicationMenuClose}
      >
        <MenuItem onClick={handleApplicationViewDetails}>
          <VisibilityIcon sx={{ mr: 1 }} fontSize="small" />
          Detayları Görüntüle
        </MenuItem>
        <MenuItem onClick={() => handleApplicationStatusChange('under_review')}>
          <FilterListIcon sx={{ mr: 1 }} fontSize="small" />
          İncelemeye Al
        </MenuItem>
        <MenuItem onClick={() => handleApplicationStatusChange('approved')}>
          <CheckIcon sx={{ mr: 1 }} fontSize="small" />
          Onayla
        </MenuItem>
        <MenuItem onClick={() => handleApplicationStatusChange('rejected')} sx={{ color: 'error.main' }}>
          <CloseIcon sx={{ mr: 1 }} fontSize="small" />
          Reddet
        </MenuItem>
      </Menu>

      {/* Application Detail Dialog */}
      <Dialog 
        open={applicationDetailDialogOpen} 
        onClose={() => setApplicationDetailDialogOpen(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Başvuru Detayları</DialogTitle>
        <DialogContent>
          {selectedAppApplication && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" gutterBottom>
                {selectedAppApplication.companyName}
              </Typography>
              <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2, mt: 2 }}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Başvuran
                  </Typography>
                  <Typography variant="body1">
                    {selectedAppApplication.applicantName}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Teşvik Türü
                  </Typography>
                  <Typography variant="body1">
                    {selectedAppApplication.incentiveType}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Durum
                  </Typography>
                  <Chip
                    label={selectedAppApplication.status}
                    color={getApplicationStatusColor(selectedAppApplication.status) as any}
                    size="small"
                  />
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Miktar
                  </Typography>
                  <Typography variant="body1" fontWeight="medium">
                    {formatApplicationAmount(selectedAppApplication.amount)}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Başvuru Tarihi
                  </Typography>
                  <Typography variant="body1">
                    {new Date(selectedAppApplication.submittedAt).toLocaleDateString('tr-TR')}
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setApplicationDetailDialogOpen(false)}>Kapat</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserManagement;