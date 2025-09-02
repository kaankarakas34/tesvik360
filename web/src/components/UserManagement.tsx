import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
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
  Chip,
  Avatar,
  Typography,
  Divider,
  Switch,
  FormControlLabel,
  Alert,
  Tooltip,
  Menu,
  ListItemIcon,
  ListItemText,
  Tabs,
  Tab,
  Badge,
} from '@mui/material';
import {
  Edit,
  Delete,
  Visibility,
  MoreVert,
  Person,
  Business,
  Email,
  Phone,
  LocationOn,
  CalendarToday,
  CreditCard,
  Block,
  CheckCircle,
  Warning,
  Add,
  Search,
  FilterList,
  Download,
} from '@mui/icons-material';
import { Link } from 'react-router-dom';

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  userType: 'COMPANY' | 'CONSULTANT';
  isActive: boolean;
  isApproved: boolean;
  creditBalance: number;
  lastLoginAt?: string;
  createdAt: string;
  company?: {
    id: string;
    companyName: string;
    address: string;
    taxNumber: string;
    phone?: string;
  };
  consultant?: {
    id: string;
    expertise: string;
    experience: number;
    phone?: string;
  };
}

interface UserManagementProps {
  users: User[];
  onUserUpdate: (userId: string, updates: Partial<User>) => void;
  onUserDelete: (userId: string) => void;
}

const UserManagement: React.FC<UserManagementProps> = ({
  users,
  onUserUpdate,
  onUserDelete,
}) => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [dialogType, setDialogType] = useState<'view' | 'edit' | 'delete' | null>(null);
  const [editForm, setEditForm] = useState<Partial<User>>({});
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'COMPANY' | 'CONSULTANT'>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ACTIVE' | 'INACTIVE' | 'PENDING'>('ALL');
  const [activeTab, setActiveTab] = useState(0);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, user: User) => {
    setAnchorEl(event.currentTarget);
    setSelectedUser(user);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUser(null);
  };

  const handleDialogOpen = (type: 'view' | 'edit' | 'delete', user: User) => {
    setSelectedUser(user);
    setDialogType(type);
    if (type === 'edit') {
      setEditForm({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        isActive: user.isActive,
        isApproved: user.isApproved,
        creditBalance: user.creditBalance,
      });
    }
    handleMenuClose();
  };

  const handleDialogClose = () => {
    setDialogType(null);
    setSelectedUser(null);
    setEditForm({});
  };

  const handleSaveUser = () => {
    if (selectedUser && editForm) {
      onUserUpdate(selectedUser.id, editForm);
      handleDialogClose();
    }
  };

  const handleDeleteUser = () => {
    if (selectedUser) {
      onUserDelete(selectedUser.id);
      handleDialogClose();
    }
  };

  const getFilteredUsers = (tabIndex: number) => {
    let statusFilter = 'ALL';
    switch (tabIndex) {
      case 1:
        statusFilter = 'PENDING';
        break;
      case 2:
        statusFilter = 'ACTIVE';
        break;
      case 3:
        statusFilter = 'INACTIVE';
        break;
      default:
        statusFilter = 'ALL';
    }

    return users.filter(user => {
      const matchesSearch = 
        user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (user.company?.companyName || '').toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesType = filterType === 'ALL' || user.userType === filterType;
      
      const matchesStatus = 
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE' && user.isActive && user.isApproved) ||
        (statusFilter === 'INACTIVE' && !user.isActive) ||
        (statusFilter === 'PENDING' && !user.isApproved);
      
      return matchesSearch && matchesType && matchesStatus;
    });
  };

  const filteredUsers = getFilteredUsers(activeTab);
  const pendingUsers = users.filter(user => !user.isApproved);
  const activeUsers = users.filter(user => user.isActive && user.isApproved);
  const inactiveUsers = users.filter(user => !user.isActive);

  const getUserStatusChip = (user: User) => {
    if (!user.isApproved) {
      return <Chip label="Onay Bekliyor" color="warning" size="small" icon={<Warning />} />;
    }
    if (!user.isActive) {
      return <Chip label="Pasif" color="error" size="small" icon={<Block />} />;
    }
    return <Chip label="Aktif" color="success" size="small" icon={<CheckCircle />} />;
  };

  return (
    <Box>
      {/* Filters and Search */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr 1fr auto' }, gap: 2, alignItems: 'center' }}>
            <TextField
              fullWidth
              placeholder="Kullanıcı ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <Search sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
            <FormControl fullWidth>
              <InputLabel>Tür</InputLabel>
              <Select
                value={filterType}
                label="Tür"
                onChange={(e) => setFilterType(e.target.value as any)}
              >
                <MenuItem value="ALL">Tümü</MenuItem>
                <MenuItem value="COMPANY">Şirket</MenuItem>
                <MenuItem value="CONSULTANT">Danışman</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel>Durum</InputLabel>
              <Select
                value={filterStatus}
                label="Durum"
                onChange={(e) => setFilterStatus(e.target.value as any)}
              >
                <MenuItem value="ALL">Tümü</MenuItem>
                <MenuItem value="ACTIVE">Aktif</MenuItem>
                <MenuItem value="INACTIVE">Pasif</MenuItem>
                <MenuItem value="PENDING">Onay Bekliyor</MenuItem>
              </Select>
            </FormControl>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                startIcon={<Add />}
                onClick={() => window.open('/register', '_blank')}
                sx={{
                  backgroundColor: '#9C27B0',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 20px',
                  fontWeight: 600,
                  textTransform: 'none',
                  boxShadow: '0 4px 12px rgba(156, 39, 176, 0.3)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: '#7B1FA2',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 16px rgba(156, 39, 176, 0.4)'
                  }
                }}
              >
                Yeni Kullanıcı
              </Button>
              <Button
                startIcon={<Download />}
                onClick={() => console.log('Export users')}
                sx={{
                  backgroundColor: '#FF9800',
                  color: 'white',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 20px',
                  fontWeight: 600,
                  textTransform: 'none',
                  boxShadow: '0 4px 12px rgba(255, 152, 0, 0.3)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    backgroundColor: '#F57C00',
                    transform: 'translateY(-2px)',
                    boxShadow: '0 6px 16px rgba(255, 152, 0, 0.4)'
                  }
                }}
              >
                Dışa Aktar
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card sx={{ mb: 2 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab 
              label={
                <Badge badgeContent={users.length} color="primary">
                  Tüm Kullanıcılar
                </Badge>
              } 
            />
            <Tab 
              label={
                <Badge badgeContent={pendingUsers.length} color="warning">
                  Onay Bekleyenler
                </Badge>
              } 
            />
            <Tab 
              label={
                <Badge badgeContent={activeUsers.length} color="success">
                  Aktif Kullanıcılar
                </Badge>
              } 
            />
            <Tab 
              label={
                <Badge badgeContent={inactiveUsers.length} color="error">
                  Pasif Kullanıcılar
                </Badge>
              } 
            />
          </Tabs>
        </Box>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader
          title={`${activeTab === 0 ? 'Tüm Kullanıcılar' : activeTab === 1 ? 'Onay Bekleyen Kullanıcılar' : activeTab === 2 ? 'Aktif Kullanıcılar' : 'Pasif Kullanıcılar'} (${filteredUsers.length})`}
          subheader={activeTab === 1 ? "Onay bekleyen kullanıcıları görüntüle ve yönet" : "Sistem kullanıcılarını görüntüle ve yönet"}
        />
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Kullanıcı</TableCell>
                <TableCell>Tür</TableCell>
                <TableCell>İletişim</TableCell>
                <TableCell>Kredi</TableCell>
                <TableCell>Son Giriş</TableCell>
                <TableCell>Durum</TableCell>
                <TableCell align="right">İşlemler</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.map((user) => (
                <TableRow key={user.id} hover>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ bgcolor: user.userType === 'COMPANY' ? 'primary.main' : 'secondary.main' }}>
                        {user.userType === 'COMPANY' ? <Business /> : <Person />}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2">
                          <Link 
                            to={`/user-profile/${user.id}`} 
                            style={{ 
                              textDecoration: 'none', 
                              color: 'inherit',
                              cursor: 'pointer'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.textDecoration = 'underline';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.textDecoration = 'none';
                            }}
                          >
                            {user.firstName} {user.lastName}
                          </Link>
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {user.email}
                        </Typography>
                        {user.company && (
                          <Typography variant="caption" color="text.secondary" display="block">
                            {user.company.companyName}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={user.userType === 'COMPANY' ? 'Şirket' : 'Danışman'}
                      color={user.userType === 'COMPANY' ? 'primary' : 'secondary'}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <Box>
                      <Typography variant="body2">{user.email}</Typography>
                      {(user.company?.phone || user.consultant?.phone) && (
                        <Typography variant="caption" color="text.secondary">
                          {user.company?.phone || user.consultant?.phone}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="subtitle2" color="success.main">
                      ₺{user.creditBalance.toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">
                      {user.lastLoginAt 
                        ? new Date(user.lastLoginAt).toLocaleDateString('tr-TR')
                        : 'Hiç giriş yapmadı'
                      }
                    </Typography>
                  </TableCell>
                  <TableCell>
                    {getUserStatusChip(user)}
                  </TableCell>
                  <TableCell align="right">
                    {activeTab === 1 && !user.isApproved ? (
                      <Box sx={{ display: 'flex', gap: 1 }}>
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          onClick={() => onUserUpdate(user.id, { isApproved: true })}
                          startIcon={<CheckCircle />}
                        >
                          Onayla
                        </Button>
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          onClick={() => handleDialogOpen('delete', user)}
                          startIcon={<Block />}
                        >
                          Reddet
                        </Button>
                      </Box>
                    ) : (
                      <IconButton
                        onClick={(e) => handleMenuClick(e, user)}
                        size="small"
                      >
                        <MoreVert />
                      </IconButton>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Context Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => selectedUser && handleDialogOpen('view', selectedUser)}>
          <ListItemIcon>
            <Visibility fontSize="small" />
          </ListItemIcon>
          <ListItemText>Görüntüle</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => selectedUser && handleDialogOpen('edit', selectedUser)}>
          <ListItemIcon>
            <Edit fontSize="small" />
          </ListItemIcon>
          <ListItemText>Düzenle</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => selectedUser && handleDialogOpen('delete', selectedUser)}>
          <ListItemIcon>
            <Delete fontSize="small" />
          </ListItemIcon>
          <ListItemText>Sil</ListItemText>
        </MenuItem>
      </Menu>

      {/* View User Dialog */}
      <Dialog open={dialogType === 'view'} onClose={handleDialogClose} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: selectedUser?.userType === 'COMPANY' ? 'primary.main' : 'secondary.main' }}>
              {selectedUser?.userType === 'COMPANY' ? <Business /> : <Person />}
            </Avatar>
            Kullanıcı Detayları
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedUser && (
            <Box>
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Kişisel Bilgiler
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Person color="action" />
                        <Typography>
                          {selectedUser.firstName} {selectedUser.lastName}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Email color="action" />
                        <Typography>{selectedUser.email}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CalendarToday color="action" />
                        <Typography>
                          Kayıt: {new Date(selectedUser.createdAt).toLocaleDateString('tr-TR')}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <CreditCard color="action" />
                        <Typography>
                          Kredi: ₺{selectedUser.creditBalance.toLocaleString()}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
                
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      {selectedUser.userType === 'COMPANY' ? 'Şirket Bilgileri' : 'Danışman Bilgileri'}
                    </Typography>
                    {selectedUser.company && (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Business color="action" />
                          <Typography>{selectedUser.company.companyName}</Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <LocationOn color="action" />
                          <Typography>{selectedUser.company.address}</Typography>
                        </Box>
                        <Typography variant="body2">
                          Vergi No: {selectedUser.company.taxNumber}
                        </Typography>
                        {selectedUser.company.phone && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Phone color="action" />
                            <Typography>{selectedUser.company.phone}</Typography>
                          </Box>
                        )}
                      </Box>
                    )}
                    {selectedUser.consultant && (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <Typography>
                          Uzmanlık: {selectedUser.consultant.expertise}
                        </Typography>
                        <Typography>
                          Deneyim: {selectedUser.consultant.experience} yıl
                        </Typography>
                        {selectedUser.consultant.phone && (
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Phone color="action" />
                            <Typography>{selectedUser.consultant.phone}</Typography>
                          </Box>
                        )}
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Box>
              
              <Box sx={{ mt: 3 }}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Hesap Durumu
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                      {getUserStatusChip(selectedUser)}
                      <Chip
                        label={selectedUser.userType === 'COMPANY' ? 'Şirket Hesabı' : 'Danışman Hesabı'}
                        color={selectedUser.userType === 'COMPANY' ? 'primary' : 'secondary'}
                        size="small"
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>Kapat</Button>
          <Button
            variant="contained"
            onClick={() => selectedUser && handleDialogOpen('edit', selectedUser)}
            startIcon={<Edit />}
          >
            Düzenle
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit User Dialog */}
      <Dialog open={dialogType === 'edit'} onClose={handleDialogClose} maxWidth="sm" fullWidth>
        <DialogTitle>Kullanıcı Düzenle</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Ad"
              value={editForm.firstName || ''}
              onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
              fullWidth
            />
            <TextField
              label="Soyad"
              value={editForm.lastName || ''}
              onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
              fullWidth
            />
            <TextField
              label="E-posta"
              value={editForm.email || ''}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              fullWidth
            />
            <TextField
              label="Kredi Bakiyesi"
              type="number"
              value={editForm.creditBalance || 0}
              onChange={(e) => setEditForm({ ...editForm, creditBalance: Number(e.target.value) })}
              fullWidth
            />
            <FormControlLabel
              control={
                <Switch
                  checked={editForm.isActive || false}
                  onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                />
              }
              label="Aktif"
            />
            <FormControlLabel
              control={
                <Switch
                  checked={editForm.isApproved || false}
                  onChange={(e) => setEditForm({ ...editForm, isApproved: e.target.checked })}
                />
              }
              label="Onaylanmış"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>İptal</Button>
          <Button variant="contained" onClick={handleSaveUser}>
            Kaydet
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete User Dialog */}
      <Dialog open={dialogType === 'delete'} onClose={handleDialogClose}>
        <DialogTitle>Kullanıcıyı Sil</DialogTitle>
        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            Bu işlem geri alınamaz!
          </Alert>
          <Typography>
            <strong>{selectedUser?.firstName} {selectedUser?.lastName}</strong> kullanıcısını silmek istediğinizden emin misiniz?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleDialogClose}>İptal</Button>
          <Button variant="contained" color="error" onClick={handleDeleteUser}>
            Sil
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserManagement;