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
  FormControl,
  InputLabel,
  Select,
  InputAdornment,
  Card,
  CardContent,
  Avatar,
  Divider,
  Tooltip,
  Badge
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Search as SearchIcon,
  TrendingUp as TrendingUpIcon,
  Assignment as AssignmentIcon,
  CheckCircle as CheckCircleIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon,
  Business as BusinessIcon,
  Person as PersonIcon,
  MonetizationOn as MonetizationOnIcon,
  FilterList as FilterListIcon,
  GetApp as ExportIcon
} from '@mui/icons-material';

interface Company {
  id: string;
  name: string;
  sector: string;
  email: string;
  phone: string;
}

interface Incentive {
  id: string;
  title: string;
  status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'UNDER_REVIEW';
  amount: number;
  createdAt: string;
  updatedAt: string;
  consultant?: string;
  company: Company;
  category: string;
  description: string;
  submittedDocuments: string[];
  reviewNotes?: string;
  approvalDate?: string;
  rejectionReason?: string;
}

interface IncentiveManagementProps {
  // Props can be added later for data fetching
}

const IncentiveManagement: React.FC<IncentiveManagementProps> = () => {
  const [incentives, setIncentives] = useState<Incentive[]>([
    {
      id: '1',
      title: 'AR-GE Teşviki - Yazılım Geliştirme',
      status: 'APPROVED',
      amount: 150000,
      createdAt: '2024-01-15',
      updatedAt: '2024-01-20',
      consultant: 'Ahmet Yılmaz',
      company: {
        id: 'c1',
        name: 'TechCorp A.Ş.',
        sector: 'Teknoloji',
        email: 'info@techcorp.com',
        phone: '+90 212 555 0101'
      },
      category: 'AR-GE',
      description: 'Yapay zeka tabanlı yazılım geliştirme projesi için AR-GE teşviki',
      submittedDocuments: ['proje_detayi.pdf', 'butce_plani.xlsx', 'sirket_belgesi.pdf'],
      reviewNotes: 'Proje kapsamı uygun, bütçe planı detaylı.',
      approvalDate: '2024-01-20'
    },
    {
      id: '2',
      title: 'İstihdam Teşviki - Genç İstihdamı',
      status: 'SUBMITTED',
      amount: 75000,
      createdAt: '2024-01-10',
      updatedAt: '2024-01-10',
      consultant: 'Fatma Demir',
      company: {
        id: 'c2',
        name: 'İnnovatif Çözümler Ltd.',
        sector: 'Danışmanlık',
        email: 'contact@innovatif.com',
        phone: '+90 216 555 0202'
      },
      category: 'İstihdam',
      description: '25 yaş altı 10 kişilik istihdam planı',
      submittedDocuments: ['istihdam_plani.pdf', 'cv_listesi.pdf'],
      reviewNotes: 'Belgeler inceleniyor.'
    },
    {
      id: '3',
      title: 'Yatırım Teşviki - Fabrika Kurulumu',
      status: 'UNDER_REVIEW',
      amount: 500000,
      createdAt: '2024-01-05',
      updatedAt: '2024-01-08',
      consultant: 'Mehmet Kaya',
      company: {
        id: 'c3',
        name: 'Üretim Sanayii A.Ş.',
        sector: 'İmalat',
        email: 'info@uretim.com',
        phone: '+90 312 555 0303'
      },
      category: 'Yatırım',
      description: 'Yeni üretim tesisi kurulumu ve makine alımı',
      submittedDocuments: ['yatirim_plani.pdf', 'arazi_belgesi.pdf', 'makine_listesi.xlsx'],
      reviewNotes: 'Teknik değerlendirme devam ediyor.'
    },
    {
      id: '4',
      title: 'İhracat Teşviki - Pazar Geliştirme',
      status: 'REJECTED',
      amount: 25000,
      createdAt: '2024-01-01',
      updatedAt: '2024-01-12',
      consultant: 'Ayşe Özkan',
      company: {
        id: 'c4',
        name: 'Global Trade Ltd.',
        sector: 'Ticaret',
        email: 'export@globaltrade.com',
        phone: '+90 232 555 0404'
      },
      category: 'İhracat',
      description: 'Avrupa pazarına açılım projesi',
      submittedDocuments: ['pazar_analizi.pdf', 'ihracat_plani.pdf'],
      rejectionReason: 'Pazar analizi yetersiz, hedef ülke seçimi belirsiz.'
    },
    {
      id: '5',
      title: 'AR-GE Teşviki - Mobil Uygulama',
      status: 'DRAFT',
      amount: 80000,
      createdAt: '2024-01-18',
      updatedAt: '2024-01-18',
      company: {
        id: 'c5',
        name: 'MobilApp Yazılım',
        sector: 'Teknoloji',
        email: 'dev@mobilapp.com',
        phone: '+90 216 555 0505'
      },
      category: 'AR-GE',
      description: 'E-ticaret mobil uygulaması geliştirme',
      submittedDocuments: ['teknik_dokuman.pdf']
    }
  ]);
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedIncentive, setSelectedIncentive] = useState<Incentive | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Edit form state
  const [editFormData, setEditFormData] = useState<Partial<Incentive>>({});

  const incentivesPerPage = 10;
  const categories = ['AR-GE', 'İstihdam', 'Yatırım', 'İhracat'];
  const statuses = [
    { value: 'DRAFT', label: 'Taslak', color: 'default', icon: <EditIcon /> },
    { value: 'SUBMITTED', label: 'Başvuru Yapıldı', color: 'info', icon: <AssignmentIcon /> },
    { value: 'UNDER_REVIEW', label: 'İnceleniyor', color: 'warning', icon: <ScheduleIcon /> },
    { value: 'APPROVED', label: 'Onaylandı', color: 'success', icon: <CheckCircleIcon /> },
    { value: 'REJECTED', label: 'Reddedildi', color: 'error', icon: <WarningIcon /> }
  ];

  // Filter incentives
  const filteredIncentives = incentives.filter(incentive => {
    const matchesSearch = 
      incentive.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incentive.company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      incentive.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (incentive.consultant && incentive.consultant.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || incentive.status === statusFilter;
    const matchesCategory = categoryFilter === 'all' || incentive.category === categoryFilter;
    
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const totalPages = Math.ceil(filteredIncentives.length / incentivesPerPage);
  const startIndex = (currentPage - 1) * incentivesPerPage;
  const currentIncentives = filteredIncentives.slice(startIndex, startIndex + incentivesPerPage);

  // Statistics
  const stats = {
    total: incentives.length,
    draft: incentives.filter(i => i.status === 'DRAFT').length,
    submitted: incentives.filter(i => i.status === 'SUBMITTED').length,
    underReview: incentives.filter(i => i.status === 'UNDER_REVIEW').length,
    approved: incentives.filter(i => i.status === 'APPROVED').length,
    rejected: incentives.filter(i => i.status === 'REJECTED').length,
    totalAmount: incentives.reduce((sum, i) => sum + i.amount, 0),
    approvedAmount: incentives.filter(i => i.status === 'APPROVED').reduce((sum, i) => sum + i.amount, 0)
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, incentive: Incentive) => {
    setAnchorEl(event.currentTarget);
    setSelectedIncentive(incentive);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedIncentive(null);
  };

  const handleView = () => {
    setViewDialogOpen(true);
    handleMenuClose();
  };

  const handleEdit = () => {
    if (selectedIncentive) {
      setEditFormData(selectedIncentive);
      setEditDialogOpen(true);
      handleMenuClose();
    }
  };

  const handleDelete = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!selectedIncentive) return;
    
    setLoading(true);
    setError(null);
    
    try {
      setIncentives(prev => prev.map(incentive => 
        incentive.id === selectedIncentive.id 
          ? { 
              ...incentive, 
              status: newStatus as any,
              updatedAt: new Date().toISOString().split('T')[0],
              ...(newStatus === 'APPROVED' && { approvalDate: new Date().toISOString().split('T')[0] })
            }
          : incentive
      ));
      handleMenuClose();
    } catch (error) {
      setError('Durum güncellenirken hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveEdit = () => {
    if (!selectedIncentive || !editFormData.title || !editFormData.amount) {
      setError('Lütfen tüm zorunlu alanları doldurun.');
      return;
    }

    setLoading(true);
    
    try {
      setIncentives(prev => prev.map(incentive => 
        incentive.id === selectedIncentive.id 
          ? { 
              ...incentive, 
              ...editFormData,
              updatedAt: new Date().toISOString().split('T')[0]
            }
          : incentive
      ));
      
      setEditDialogOpen(false);
      setError(null);
    } catch (error) {
      setError('Teşvik güncellenirken hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = () => {
    if (selectedIncentive) {
      setIncentives(prev => prev.filter(incentive => incentive.id !== selectedIncentive.id));
      setDeleteDialogOpen(false);
    }
  };

  const getStatusColor = (status: string) => {
    const statusObj = statuses.find(s => s.value === status);
    return statusObj?.color || 'default';
  };

  const getStatusIcon = (status: string) => {
    const statusObj = statuses.find(s => s.value === status);
    return statusObj?.icon || <AssignmentIcon />;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  const exportData = () => {
    // Export functionality can be implemented here
    console.log('Exporting incentive data...');
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 'bold' }}>
          Teşvik Yönetimi
        </Typography>
        <Button
          variant="outlined"
          startIcon={<ExportIcon />}
          onClick={exportData}
          sx={{ borderRadius: 2 }}
        >
          Dışa Aktar
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '1fr 1fr 1fr 1fr' }, gap: 3, mb: 3 }}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="text.secondary" gutterBottom variant="body2">
                  Toplam Teşvik
                </Typography>
                <Typography variant="h4" component="div">
                  {stats.total}
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'primary.main' }}>
                <TrendingUpIcon />
              </Avatar>
            </Box>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="text.secondary" gutterBottom variant="body2">
                  Onaylanan
                </Typography>
                <Typography variant="h4" component="div">
                  {stats.approved}
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'success.main' }}>
                <CheckCircleIcon />
              </Avatar>
            </Box>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="text.secondary" gutterBottom variant="body2">
                  İnceleniyor
                </Typography>
                <Typography variant="h4" component="div">
                  {stats.underReview + stats.submitted}
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'warning.main' }}>
                <ScheduleIcon />
              </Avatar>
            </Box>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="text.secondary" gutterBottom variant="body2">
                  Toplam Tutar
                </Typography>
                <Typography variant="h6" component="div">
                  {formatCurrency(stats.totalAmount)}
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'info.main' }}>
                <MonetizationOnIcon />
              </Avatar>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Search and Filter */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              placeholder="Teşvik, şirket veya danışman ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              sx={{ flexGrow: 1, minWidth: 250 }}
            />
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Durum</InputLabel>
              <Select
                value={statusFilter}
                label="Durum"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">Tümü</MenuItem>
                {statuses.map(status => (
                  <MenuItem key={status.value} value={status.value}>{status.label}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: 150 }}>
              <InputLabel>Kategori</InputLabel>
              <Select
                value={categoryFilter}
                label="Kategori"
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <MenuItem value="all">Tümü</MenuItem>
                {categories.map(category => (
                  <MenuItem key={category} value={category}>{category}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </CardContent>
      </Card>

      {/* Incentives Table */}
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Teşvik Bilgileri</TableCell>
              <TableCell>Şirket</TableCell>
              <TableCell>Kategori</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell>Tutar</TableCell>
              <TableCell>Danışman</TableCell>
              <TableCell>Tarih</TableCell>
              <TableCell align="right">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {currentIncentives.map((incentive) => (
              <TableRow key={incentive.id} hover>
                <TableCell>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                      {incentive.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {incentive.description}
                    </Typography>
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.main' }}>
                      <BusinessIcon fontSize="small" />
                    </Avatar>
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                        {incentive.company.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {incentive.company.sector}
                      </Typography>
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={incentive.category}
                    color="primary"
                    variant="outlined"
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    icon={getStatusIcon(incentive.status)}
                    label={statuses.find(s => s.value === incentive.status)?.label || incentive.status}
                    color={getStatusColor(incentive.status) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                    {formatCurrency(incentive.amount)}
                  </Typography>
                </TableCell>
                <TableCell>
                  {incentive.consultant ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ width: 24, height: 24, bgcolor: 'secondary.main' }}>
                        <PersonIcon fontSize="small" />
                      </Avatar>
                      <Typography variant="body2">
                        {incentive.consultant}
                      </Typography>
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Atanmamış
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {formatDate(incentive.createdAt)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Güncelleme: {formatDate(incentive.updatedAt)}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    onClick={(e) => handleMenuOpen(e, incentive)}
                    size="small"
                  >
                    <MoreVertIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      {totalPages > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
          <Pagination
            count={totalPages}
            page={currentPage}
            onChange={(event, value) => setCurrentPage(value)}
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
        <MenuItem onClick={handleView}>
          <VisibilityIcon sx={{ mr: 1 }} />
          Detayları Görüntüle
        </MenuItem>
        <MenuItem onClick={handleEdit}>
          <EditIcon sx={{ mr: 1 }} />
          Düzenle
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleStatusUpdate('UNDER_REVIEW')}>
          <ScheduleIcon sx={{ mr: 1 }} />
          İncelemeye Al
        </MenuItem>
        <MenuItem onClick={() => handleStatusUpdate('APPROVED')}>
          <CheckCircleIcon sx={{ mr: 1 }} />
          Onayla
        </MenuItem>
        <MenuItem onClick={() => handleStatusUpdate('REJECTED')}>
          <WarningIcon sx={{ mr: 1 }} />
          Reddet
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <DeleteIcon sx={{ mr: 1 }} />
          Sil
        </MenuItem>
      </Menu>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <TrendingUpIcon />
            Teşvik Detayları
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedIncentive && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  {selectedIncentive.title}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {selectedIncentive.description}
                </Typography>
              </Box>
              
              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3 }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary">Şirket Bilgileri</Typography>
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                      {selectedIncentive.company.name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Sektör: {selectedIncentive.company.sector}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      E-posta: {selectedIncentive.company.email}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Telefon: {selectedIncentive.company.phone}
                    </Typography>
                  </Box>
                </Box>
                
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle2" color="text.secondary">Teşvik Bilgileri</Typography>
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="body2">
                      <strong>Kategori:</strong> {selectedIncentive.category}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Tutar:</strong> {formatCurrency(selectedIncentive.amount)}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Durum:</strong> 
                      <Chip 
                        label={statuses.find(s => s.value === selectedIncentive.status)?.label}
                        color={getStatusColor(selectedIncentive.status) as any}
                        size="small"
                        sx={{ ml: 1 }}
                      />
                    </Typography>
                    {selectedIncentive.consultant && (
                      <Typography variant="body2">
                        <strong>Danışman:</strong> {selectedIncentive.consultant}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>
              
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Tarihler</Typography>
                <Box sx={{ mt: 1 }}>
                  <Typography variant="body2">
                    <strong>Oluşturulma:</strong> {formatDate(selectedIncentive.createdAt)}
                  </Typography>
                  <Typography variant="body2">
                    <strong>Son Güncelleme:</strong> {formatDate(selectedIncentive.updatedAt)}
                  </Typography>
                  {selectedIncentive.approvalDate && (
                    <Typography variant="body2">
                      <strong>Onay Tarihi:</strong> {formatDate(selectedIncentive.approvalDate)}
                    </Typography>
                  )}
                </Box>
              </Box>
              
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Belgeler</Typography>
                <Box sx={{ mt: 1 }}>
                  {selectedIncentive.submittedDocuments.map((doc, index) => (
                    <Chip
                      key={index}
                      label={doc}
                      variant="outlined"
                      size="small"
                      sx={{ mr: 0.5, mb: 0.5 }}
                    />
                  ))}
                </Box>
              </Box>
              
              {selectedIncentive.reviewNotes && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">İnceleme Notları</Typography>
                  <Paper sx={{ p: 2, mt: 1, bgcolor: 'grey.50' }}>
                    <Typography variant="body2">
                      {selectedIncentive.reviewNotes}
                    </Typography>
                  </Paper>
                </Box>
              )}
              
              {selectedIncentive.rejectionReason && (
                <Box>
                  <Typography variant="subtitle2" color="error">Red Gerekçesi</Typography>
                  <Paper sx={{ p: 2, mt: 1, bgcolor: 'error.50', border: '1px solid', borderColor: 'error.200' }}>
                    <Typography variant="body2" color="error">
                      {selectedIncentive.rejectionReason}
                    </Typography>
                  </Paper>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Kapat</Button>
          <Button onClick={handleEdit} variant="contained" startIcon={<EditIcon />}>
            Düzenle
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Teşvik Düzenle</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Başlık *"
              value={editFormData.title || ''}
              onChange={(e) => setEditFormData(prev => ({ ...prev, title: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Açıklama"
              value={editFormData.description || ''}
              onChange={(e) => setEditFormData(prev => ({ ...prev, description: e.target.value }))}
              multiline
              rows={3}
              fullWidth
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Kategori</InputLabel>
                <Select
                  value={editFormData.category || ''}
                  label="Kategori"
                  onChange={(e) => setEditFormData(prev => ({ ...prev, category: e.target.value }))}
                >
                  {categories.map(category => (
                    <MenuItem key={category} value={category}>{category}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Durum</InputLabel>
                <Select
                  value={editFormData.status || ''}
                  label="Durum"
                  onChange={(e) => setEditFormData(prev => ({ ...prev, status: e.target.value as any }))}
                >
                  {statuses.map(status => (
                    <MenuItem key={status.value} value={status.value}>{status.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <TextField
              label="Tutar *"
              type="number"
              value={editFormData.amount || ''}
              onChange={(e) => setEditFormData(prev => ({ ...prev, amount: Number(e.target.value) }))}
              fullWidth
              InputProps={{
                startAdornment: <InputAdornment position="start">₺</InputAdornment>,
              }}
            />
            <TextField
              label="İnceleme Notları"
              value={editFormData.reviewNotes || ''}
              onChange={(e) => setEditFormData(prev => ({ ...prev, reviewNotes: e.target.value }))}
              multiline
              rows={3}
              fullWidth
            />
            {editFormData.status === 'REJECTED' && (
              <TextField
                label="Red Gerekçesi"
                value={editFormData.rejectionReason || ''}
                onChange={(e) => setEditFormData(prev => ({ ...prev, rejectionReason: e.target.value }))}
                multiline
                rows={2}
                fullWidth
              />
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>İptal</Button>
          <Button onClick={handleSaveEdit} variant="contained" disabled={loading}>
            {loading ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Teşviki Sil</DialogTitle>
        <DialogContent>
          <Typography>
            "{selectedIncentive?.title}" başlıklı teşviki silmek istediğinizden emin misiniz?
            Bu işlem geri alınamaz.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>İptal</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained">
            Sil
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default IncentiveManagement;