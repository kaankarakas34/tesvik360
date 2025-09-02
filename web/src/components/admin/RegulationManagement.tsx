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
  Fab,
  InputAdornment,
  Card,
  CardContent,
  CardActions
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Gavel as GavelIcon,
  Description as DescriptionIcon,
  DateRange as DateRangeIcon
} from '@mui/icons-material';

interface Regulation {
  id: number;
  title: string;
  description: string;
  category: string;
  status: 'active' | 'draft' | 'archived';
  effectiveDate: string;
  lastModified: string;
  createdBy: string;
  content: string;
  tags: string[];
}

interface RegulationManagementProps {
  // Props can be added later for data fetching
}

const RegulationManagement: React.FC<RegulationManagementProps> = () => {
  const [regulations, setRegulations] = useState<Regulation[]>([
    {
      id: 1,
      title: "AR-GE Teşvik Yönetmeliği",
      description: "Araştırma ve geliştirme faaliyetleri için sağlanan teşviklerin usul ve esasları",
      category: "AR-GE",
      status: "active",
      effectiveDate: "2024-01-01",
      lastModified: "2024-01-15",
      createdBy: "Admin",
      content: "AR-GE teşvik yönetmeliği detaylı içeriği...",
      tags: ["arge", "teşvik", "yönetmelik"]
    },
    {
      id: 2,
      title: "İstihdam Teşvik Kanunu",
      description: "İstihdamı artırmaya yönelik teşvik tedbirleri",
      category: "İstihdam",
      status: "active",
      effectiveDate: "2024-02-01",
      lastModified: "2024-02-10",
      createdBy: "Admin",
      content: "İstihdam teşvik kanunu detaylı içeriği...",
      tags: ["istihdam", "teşvik", "kanun"]
    }
  ]);
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedRegulation, setSelectedRegulation] = useState<Regulation | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState<Partial<Regulation>>({
    title: '',
    description: '',
    category: '',
    status: 'draft',
    effectiveDate: '',
    content: '',
    tags: []
  });

  const regulationsPerPage = 10;
  const categories = ['AR-GE', 'İstihdam', 'Yatırım', 'İhracat', 'Diğer'];
  const statuses = [
    { value: 'active', label: 'Aktif', color: 'success' },
    { value: 'draft', label: 'Taslak', color: 'warning' },
    { value: 'archived', label: 'Arşivlenmiş', color: 'default' }
  ];

  // Filter regulations
  const filteredRegulations = regulations.filter(regulation => {
    const matchesSearch = 
      regulation.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      regulation.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      regulation.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesCategory = categoryFilter === 'all' || regulation.category === categoryFilter;
    const matchesStatus = statusFilter === 'all' || regulation.status === statusFilter;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const totalPages = Math.ceil(filteredRegulations.length / regulationsPerPage);
  const startIndex = (currentPage - 1) * regulationsPerPage;
  const currentRegulations = filteredRegulations.slice(startIndex, startIndex + regulationsPerPage);

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, regulation: Regulation) => {
    setAnchorEl(event.currentTarget);
    setSelectedRegulation(regulation);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedRegulation(null);
  };

  const handleAdd = () => {
    setFormData({
      title: '',
      description: '',
      category: '',
      status: 'draft',
      effectiveDate: '',
      content: '',
      tags: []
    });
    setIsEditing(false);
    setDialogOpen(true);
  };

  const handleEdit = () => {
    if (selectedRegulation) {
      setFormData(selectedRegulation);
      setIsEditing(true);
      setDialogOpen(true);
      handleMenuClose();
    }
  };

  const handleView = () => {
    setViewDialogOpen(true);
    handleMenuClose();
  };

  const handleDelete = () => {
    setDeleteDialogOpen(true);
    handleMenuClose();
  };

  const handleSave = () => {
    if (!formData.title || !formData.description || !formData.category) {
      setError('Lütfen tüm zorunlu alanları doldurun.');
      return;
    }

    setLoading(true);
    
    try {
      if (isEditing && selectedRegulation) {
        // Update existing regulation
        setRegulations(prev => prev.map(reg => 
          reg.id === selectedRegulation.id 
            ? { 
                ...reg, 
                ...formData, 
                lastModified: new Date().toISOString().split('T')[0],
                tags: typeof formData.tags === 'string' 
                  ? (formData.tags as string).split(',').map(tag => tag.trim())
                  : formData.tags || []
              }
            : reg
        ));
      } else {
        // Add new regulation
        const newRegulation: Regulation = {
          id: Math.max(...regulations.map(r => r.id)) + 1,
          title: formData.title!,
          description: formData.description!,
          category: formData.category!,
          status: formData.status as 'active' | 'draft' | 'archived',
          effectiveDate: formData.effectiveDate!,
          lastModified: new Date().toISOString().split('T')[0],
          createdBy: 'Admin',
          content: formData.content!,
          tags: typeof formData.tags === 'string' 
            ? (formData.tags as string).split(',').map(tag => tag.trim())
            : formData.tags || []
        };
        setRegulations(prev => [...prev, newRegulation]);
      }
      
      setDialogOpen(false);
      setError(null);
    } catch (error) {
      setError('Mevzuat kaydedilirken hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = () => {
    if (selectedRegulation) {
      setRegulations(prev => prev.filter(reg => reg.id !== selectedRegulation.id));
      setDeleteDialogOpen(false);
    }
  };

  const getStatusColor = (status: string) => {
    const statusObj = statuses.find(s => s.value === status);
    return statusObj?.color || 'default';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('tr-TR');
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 'bold' }}>
          Mevzuat Yönetimi
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAdd}
          sx={{ borderRadius: 2 }}
        >
          Yeni Mevzuat Ekle
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Search and Filter */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <TextField
              placeholder="Mevzuat ara..."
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
          </Box>
        </CardContent>
      </Card>

      {/* Regulations Table */}
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Başlık</TableCell>
              <TableCell>Kategori</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell>Yürürlük Tarihi</TableCell>
              <TableCell>Son Güncelleme</TableCell>
              <TableCell align="right">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {currentRegulations.map((regulation) => (
              <TableRow key={regulation.id} hover>
                <TableCell>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                      {regulation.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {regulation.description}
                    </Typography>
                    <Box sx={{ mt: 1 }}>
                      {regulation.tags.map((tag, index) => (
                        <Chip
                          key={index}
                          label={tag}
                          size="small"
                          variant="outlined"
                          sx={{ mr: 0.5, mb: 0.5 }}
                        />
                      ))}
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    label={regulation.category}
                    color="primary"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Chip
                    label={statuses.find(s => s.value === regulation.status)?.label || regulation.status}
                    color={getStatusColor(regulation.status) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>{formatDate(regulation.effectiveDate)}</TableCell>
                <TableCell>{formatDate(regulation.lastModified)}</TableCell>
                <TableCell align="right">
                  <IconButton
                    onClick={(e) => handleMenuOpen(e, regulation)}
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
          Görüntüle
        </MenuItem>
        <MenuItem onClick={handleEdit}>
          <EditIcon sx={{ mr: 1 }} />
          Düzenle
        </MenuItem>
        <MenuItem onClick={handleDelete} sx={{ color: 'error.main' }}>
          <DeleteIcon sx={{ mr: 1 }} />
          Sil
        </MenuItem>
      </Menu>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {isEditing ? 'Mevzuat Düzenle' : 'Yeni Mevzuat Ekle'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Başlık *"
              value={formData.title || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              fullWidth
            />
            <TextField
              label="Açıklama *"
              value={formData.description || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              multiline
              rows={2}
              fullWidth
            />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Kategori *</InputLabel>
                <Select
                  value={formData.category || ''}
                  label="Kategori *"
                  onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                >
                  {categories.map(category => (
                    <MenuItem key={category} value={category}>{category}</MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Durum</InputLabel>
                <Select
                  value={formData.status || 'draft'}
                  label="Durum"
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
                >
                  {statuses.map(status => (
                    <MenuItem key={status.value} value={status.value}>{status.label}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
            <TextField
              label="Yürürlük Tarihi"
              type="date"
              value={formData.effectiveDate || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, effectiveDate: e.target.value }))}
              InputLabelProps={{ shrink: true }}
              fullWidth
            />
            <TextField
              label="İçerik"
              value={formData.content || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              multiline
              rows={6}
              fullWidth
            />
            <TextField
              label="Etiketler (virgülle ayırın)"
              value={Array.isArray(formData.tags) ? formData.tags.join(', ') : formData.tags || ''}
              onChange={(e) => setFormData(prev => ({ ...prev, tags: e.target.value.split(',').map(tag => tag.trim()).filter(tag => tag) }))}
              fullWidth
              helperText="Örnek: arge, teşvik, yönetmelik"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>İptal</Button>
          <Button onClick={handleSave} variant="contained" disabled={loading}>
            {loading ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <GavelIcon />
            {selectedRegulation?.title}
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedRegulation && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Açıklama</Typography>
                <Typography variant="body1">{selectedRegulation.description}</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 4 }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Kategori</Typography>
                  <Chip label={selectedRegulation.category} color="primary" variant="outlined" />
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Durum</Typography>
                  <Chip 
                    label={statuses.find(s => s.value === selectedRegulation.status)?.label || selectedRegulation.status}
                    color={getStatusColor(selectedRegulation.status) as any}
                  />
                </Box>
              </Box>
              <Box sx={{ display: 'flex', gap: 4 }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Yürürlük Tarihi</Typography>
                  <Typography variant="body1">{formatDate(selectedRegulation.effectiveDate)}</Typography>
                </Box>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Son Güncelleme</Typography>
                  <Typography variant="body1">{formatDate(selectedRegulation.lastModified)}</Typography>
                </Box>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Etiketler</Typography>
                <Box sx={{ mt: 1 }}>
                  {selectedRegulation.tags.map((tag, index) => (
                    <Chip
                      key={index}
                      label={tag}
                      size="small"
                      variant="outlined"
                      sx={{ mr: 0.5, mb: 0.5 }}
                    />
                  ))}
                </Box>
              </Box>
              <Box>
                <Typography variant="subtitle2" color="text.secondary">İçerik</Typography>
                <Paper sx={{ p: 2, mt: 1, bgcolor: 'grey.50' }}>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                    {selectedRegulation.content}
                  </Typography>
                </Paper>
              </Box>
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Mevzuatı Sil</DialogTitle>
        <DialogContent>
          <Typography>
            "{selectedRegulation?.title}" başlıklı mevzuatı silmek istediğinizden emin misiniz?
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

export default RegulationManagement;