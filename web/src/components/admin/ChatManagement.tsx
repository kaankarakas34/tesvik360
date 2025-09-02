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
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Badge,
  Tooltip,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Visibility as VisibilityIcon,
  Block as BlockIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Chat as ChatIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Message as MessageIcon,
  SupervisorAccount as SupervisorAccountIcon,
  FilterList as FilterListIcon,
  Refresh as RefreshIcon,
  Send as SendIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { tr } from 'date-fns/locale';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  role: 'USER' | 'CONSULTANT' | 'ADMIN';
  specialization?: string;
}

interface Message {
  id: string;
  content: string;
  type: 'text' | 'image' | 'file';
  senderId: string;
  isRead: boolean;
  createdAt: string;
  sender: User;
  isAdminMessage?: boolean;
}

interface ChatRoom {
  id: string;
  subject: string;
  status: 'ACTIVE' | 'CLOSED' | 'SUSPENDED';
  userId: string;
  consultantId: string;
  createdAt: string;
  updatedAt: string;
  user: User;
  consultant: User;
  messages: Message[];
  unreadCount: number;
  lastMessage?: Message;
  isMonitored: boolean;
  adminNotes?: string;
}

interface ChatManagementProps {
  // Props can be added later for data fetching
}

const ChatManagement: React.FC<ChatManagementProps> = () => {
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([
    {
      id: '1',
      subject: 'AR-GE Teşviki Danışmanlığı',
      status: 'ACTIVE',
      userId: 'u1',
      consultantId: 'c1',
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-15T14:30:00Z',
      user: {
        id: 'u1',
        firstName: 'Mehmet',
        lastName: 'Yılmaz',
        email: 'mehmet@techcorp.com',
        role: 'USER'
      },
      consultant: {
        id: 'c1',
        firstName: 'Dr. Ayşe',
        lastName: 'Demir',
        email: 'ayse@consultant.com',
        role: 'CONSULTANT',
        specialization: 'AR-GE Teşvikleri'
      },
      messages: [
        {
          id: 'm1',
          content: 'Merhaba, AR-GE teşviki hakkında bilgi almak istiyorum.',
          type: 'text',
          senderId: 'u1',
          isRead: true,
          createdAt: '2024-01-15T10:00:00Z',
          sender: {
            id: 'u1',
            firstName: 'Mehmet',
            lastName: 'Yılmaz',
            email: 'mehmet@techcorp.com',
            role: 'USER'
          }
        },
        {
          id: 'm2',
          content: 'Tabii ki! AR-GE teşvikleri hakkında size yardımcı olabilirim. Hangi konuda detay istiyorsunuz?',
          type: 'text',
          senderId: 'c1',
          isRead: true,
          createdAt: '2024-01-15T10:05:00Z',
          sender: {
            id: 'c1',
            firstName: 'Dr. Ayşe',
            lastName: 'Demir',
            email: 'ayse@consultant.com',
            role: 'CONSULTANT'
          }
        }
      ],
      unreadCount: 0,
      isMonitored: false
    },
    {
      id: '2',
      subject: 'İstihdam Teşviki Başvurusu',
      status: 'ACTIVE',
      userId: 'u2',
      consultantId: 'c2',
      createdAt: '2024-01-14T09:00:00Z',
      updatedAt: '2024-01-15T16:45:00Z',
      user: {
        id: 'u2',
        firstName: 'Fatma',
        lastName: 'Özkan',
        email: 'fatma@innovatif.com',
        role: 'USER'
      },
      consultant: {
        id: 'c2',
        firstName: 'Ahmet',
        lastName: 'Kaya',
        email: 'ahmet@consultant.com',
        role: 'CONSULTANT',
        specialization: 'İstihdam Teşvikleri'
      },
      messages: [
        {
          id: 'm3',
          content: 'İstihdam teşviki için gerekli belgeler nelerdir?',
          type: 'text',
          senderId: 'u2',
          isRead: false,
          createdAt: '2024-01-15T16:45:00Z',
          sender: {
            id: 'u2',
            firstName: 'Fatma',
            lastName: 'Özkan',
            email: 'fatma@innovatif.com',
            role: 'USER'
          }
        }
      ],
      unreadCount: 1,
      isMonitored: true,
      adminNotes: 'Öncelikli takip edilmeli'
    },
    {
      id: '3',
      subject: 'Yatırım Teşviki Sorunu',
      status: 'SUSPENDED',
      userId: 'u3',
      consultantId: 'c1',
      createdAt: '2024-01-10T11:00:00Z',
      updatedAt: '2024-01-12T09:30:00Z',
      user: {
        id: 'u3',
        firstName: 'Can',
        lastName: 'Demir',
        email: 'can@uretim.com',
        role: 'USER'
      },
      consultant: {
        id: 'c1',
        firstName: 'Dr. Ayşe',
        lastName: 'Demir',
        email: 'ayse@consultant.com',
        role: 'CONSULTANT',
        specialization: 'AR-GE Teşvikleri'
      },
      messages: [
        {
          id: 'm4',
          content: 'Bu konuşma uygunsuz içerik nedeniyle askıya alınmıştır.',
          type: 'text',
          senderId: 'admin',
          isRead: true,
          createdAt: '2024-01-12T09:30:00Z',
          sender: {
            id: 'admin',
            firstName: 'Sistem',
            lastName: 'Yöneticisi',
            email: 'admin@tesvik360.com',
            role: 'ADMIN'
          },
          isAdminMessage: true
        }
      ],
      unreadCount: 0,
      isMonitored: true,
      adminNotes: 'Uygunsuz içerik tespit edildi, askıya alındı'
    }
  ]);
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedChat, setSelectedChat] = useState<ChatRoom | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [interventionDialogOpen, setInterventionDialogOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [monitoredOnly, setMonitoredOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Intervention form state
  const [interventionMessage, setInterventionMessage] = useState('');
  const [adminNotes, setAdminNotes] = useState('');

  const chatsPerPage = 10;
  const statuses = [
    { value: 'ACTIVE', label: 'Aktif', color: 'success', icon: <CheckCircleIcon /> },
    { value: 'CLOSED', label: 'Kapalı', color: 'default', icon: <CloseIcon /> },
    { value: 'SUSPENDED', label: 'Askıya Alınmış', color: 'error', icon: <WarningIcon /> }
  ];

  // Filter chat rooms
  const filteredChatRooms = chatRooms.filter(chat => {
    const matchesSearch = 
      chat.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.consultant.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      chat.consultant.lastName.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || chat.status === statusFilter;
    const matchesMonitored = !monitoredOnly || chat.isMonitored;
    
    return matchesSearch && matchesStatus && matchesMonitored;
  });

  const totalPages = Math.ceil(filteredChatRooms.length / chatsPerPage);
  const startIndex = (currentPage - 1) * chatsPerPage;
  const currentChats = filteredChatRooms.slice(startIndex, startIndex + chatsPerPage);

  // Statistics
  const stats = {
    total: chatRooms.length,
    active: chatRooms.filter(c => c.status === 'ACTIVE').length,
    closed: chatRooms.filter(c => c.status === 'CLOSED').length,
    suspended: chatRooms.filter(c => c.status === 'SUSPENDED').length,
    monitored: chatRooms.filter(c => c.isMonitored).length,
    unreadMessages: chatRooms.reduce((sum, c) => sum + c.unreadCount, 0)
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, chat: ChatRoom) => {
    setAnchorEl(event.currentTarget);
    setSelectedChat(chat);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedChat(null);
  };

  const handleView = () => {
    setViewDialogOpen(true);
    handleMenuClose();
  };

  const handleIntervention = () => {
    if (selectedChat) {
      setAdminNotes(selectedChat.adminNotes || '');
      setInterventionDialogOpen(true);
      handleMenuClose();
    }
  };

  const handleStatusUpdate = async (newStatus: string) => {
    if (!selectedChat) return;
    
    setLoading(true);
    setError(null);
    
    try {
      setChatRooms(prev => prev.map(chat => 
        chat.id === selectedChat.id 
          ? { 
              ...chat, 
              status: newStatus as any,
              updatedAt: new Date().toISOString()
            }
          : chat
      ));
      handleMenuClose();
    } catch (error) {
      setError('Durum güncellenirken hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleMonitoring = async () => {
    if (!selectedChat) return;
    
    setLoading(true);
    
    try {
      setChatRooms(prev => prev.map(chat => 
        chat.id === selectedChat.id 
          ? { 
              ...chat, 
              isMonitored: !chat.isMonitored,
              updatedAt: new Date().toISOString()
            }
          : chat
      ));
      handleMenuClose();
    } catch (error) {
      setError('İzleme durumu güncellenirken hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendIntervention = () => {
    if (!selectedChat || !interventionMessage.trim()) {
      setError('Lütfen müdahale mesajını girin.');
      return;
    }

    setLoading(true);
    
    try {
      const newMessage: Message = {
        id: `admin_${Date.now()}`,
        content: interventionMessage.trim(),
        type: 'text',
        senderId: 'admin',
        isRead: false,
        createdAt: new Date().toISOString(),
        sender: {
          id: 'admin',
          firstName: 'Sistem',
          lastName: 'Yöneticisi',
          email: 'admin@tesvik360.com',
          role: 'ADMIN'
        },
        isAdminMessage: true
      };
      
      setChatRooms(prev => prev.map(chat => 
        chat.id === selectedChat.id 
          ? { 
              ...chat, 
              messages: [...chat.messages, newMessage],
              lastMessage: newMessage,
              adminNotes: adminNotes,
              updatedAt: new Date().toISOString(),
              isMonitored: true
            }
          : chat
      ));
      
      setInterventionDialogOpen(false);
      setInterventionMessage('');
      setAdminNotes('');
      setError(null);
    } catch (error) {
      setError('Müdahale mesajı gönderilirken hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteChat = () => {
    if (selectedChat) {
      setChatRooms(prev => prev.filter(chat => chat.id !== selectedChat.id));
      handleMenuClose();
    }
  };

  const getStatusColor = (status: string) => {
    const statusObj = statuses.find(s => s.value === status);
    return statusObj?.color || 'default';
  };

  const getStatusIcon = (status: string) => {
    const statusObj = statuses.find(s => s.value === status);
    return statusObj?.icon || <ChatIcon />;
  };

  const formatDate = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), {
      addSuffix: true,
      locale: tr
    });
  };

  const refreshData = () => {
    setLoading(true);
    // Simulate data refresh
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h2" sx={{ fontWeight: 'bold' }}>
          Sohbet Yönetimi
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={refreshData}
          disabled={loading}
          sx={{ borderRadius: 2 }}
        >
          Yenile
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* Statistics Cards */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(5, 1fr)' }, gap: 3, mb: 3 }}>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="text.secondary" gutterBottom variant="body2">
                  Toplam Sohbet
                </Typography>
                <Typography variant="h4" component="div">
                  {stats.total}
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'primary.main' }}>
                <ChatIcon />
              </Avatar>
            </Box>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="text.secondary" gutterBottom variant="body2">
                  Aktif
                </Typography>
                <Typography variant="h4" component="div">
                  {stats.active}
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
                  Askıda
                </Typography>
                <Typography variant="h4" component="div">
                  {stats.suspended}
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'error.main' }}>
                <WarningIcon />
              </Avatar>
            </Box>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="text.secondary" gutterBottom variant="body2">
                  İzlenen
                </Typography>
                <Typography variant="h4" component="div">
                  {stats.monitored}
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'warning.main' }}>
                <SupervisorAccountIcon />
              </Avatar>
            </Box>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography color="text.secondary" gutterBottom variant="body2">
                  Okunmamış
                </Typography>
                <Typography variant="h4" component="div">
                  {stats.unreadMessages}
                </Typography>
              </Box>
              <Avatar sx={{ bgcolor: 'info.main' }}>
                <MessageIcon />
              </Avatar>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Search and Filter */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center' }}>
            <TextField
              placeholder="Sohbet, kullanıcı veya danışman ara..."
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
            <FormControlLabel
              control={
                <Switch
                  checked={monitoredOnly}
                  onChange={(e) => setMonitoredOnly(e.target.checked)}
                />
              }
              label="Sadece İzlenenler"
            />
          </Box>
        </CardContent>
      </Card>

      {/* Chat Rooms Table */}
      <TableContainer component={Paper} sx={{ mb: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Sohbet Bilgileri</TableCell>
              <TableCell>Katılımcılar</TableCell>
              <TableCell>Durum</TableCell>
              <TableCell>Son Mesaj</TableCell>
              <TableCell>İzleme</TableCell>
              <TableCell>Tarih</TableCell>
              <TableCell align="right">İşlemler</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {currentChats.map((chat) => (
              <TableRow key={chat.id} hover>
                <TableCell>
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                      {chat.subject}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      ID: {chat.id}
                    </Typography>
                    {chat.adminNotes && (
                      <Typography variant="body2" color="warning.main" sx={{ mt: 0.5 }}>
                        Not: {chat.adminNotes}
                      </Typography>
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ width: 24, height: 24, bgcolor: 'primary.main' }}>
                        <PersonIcon fontSize="small" />
                      </Avatar>
                      <Typography variant="body2">
                        {chat.user.firstName} {chat.user.lastName}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar sx={{ width: 24, height: 24, bgcolor: 'secondary.main' }}>
                        <BusinessIcon fontSize="small" />
                      </Avatar>
                      <Typography variant="body2">
                        {chat.consultant.firstName} {chat.consultant.lastName}
                      </Typography>
                      {chat.consultant.specialization && (
                        <Chip
                          label={chat.consultant.specialization}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </Box>
                </TableCell>
                <TableCell>
                  <Chip
                    icon={getStatusIcon(chat.status)}
                    label={statuses.find(s => s.value === chat.status)?.label || chat.status}
                    color={getStatusColor(chat.status) as any}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  {chat.lastMessage || (chat.messages && chat.messages.length > 0) ? (
                    <Box>
                      <Typography variant="body2" sx={{ 
                        maxWidth: 200, 
                        overflow: 'hidden', 
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {(chat.lastMessage || chat.messages[chat.messages.length - 1]).content}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate((chat.lastMessage || chat.messages[chat.messages.length - 1]).createdAt)}
                      </Typography>
                      {chat.unreadCount > 0 && (
                        <Badge badgeContent={chat.unreadCount} color="error" sx={{ ml: 1 }} />
                      )}
                    </Box>
                  ) : (
                    <Typography variant="body2" color="text.secondary">
                      Henüz mesaj yok
                    </Typography>
                  )}
                </TableCell>
                <TableCell>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    {chat.isMonitored ? (
                      <Chip
                        icon={<SupervisorAccountIcon />}
                        label="İzleniyor"
                        color="warning"
                        size="small"
                      />
                    ) : (
                      <Chip
                        label="İzlenmiyor"
                        variant="outlined"
                        size="small"
                      />
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {formatDate(chat.createdAt)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Güncelleme: {formatDate(chat.updatedAt)}
                  </Typography>
                </TableCell>
                <TableCell align="right">
                  <IconButton
                    onClick={(e) => handleMenuOpen(e, chat)}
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
          Sohbeti Görüntüle
        </MenuItem>
        <MenuItem onClick={handleIntervention}>
          <SupervisorAccountIcon sx={{ mr: 1 }} />
          Müdahale Et
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleToggleMonitoring}>
          {selectedChat?.isMonitored ? (
            <>
              <VisibilityIcon sx={{ mr: 1 }} />
              İzlemeyi Durdur
            </>
          ) : (
            <>
              <SupervisorAccountIcon sx={{ mr: 1 }} />
              İzlemeye Al
            </>
          )}
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => handleStatusUpdate('ACTIVE')}>
          <CheckCircleIcon sx={{ mr: 1 }} />
          Aktif Yap
        </MenuItem>
        <MenuItem onClick={() => handleStatusUpdate('SUSPENDED')}>
          <BlockIcon sx={{ mr: 1 }} />
          Askıya Al
        </MenuItem>
        <MenuItem onClick={() => handleStatusUpdate('CLOSED')}>
          <CloseIcon sx={{ mr: 1 }} />
          Kapat
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleDeleteChat} sx={{ color: 'error.main' }}>
          <DeleteIcon sx={{ mr: 1 }} />
          Sil
        </MenuItem>
      </Menu>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onClose={() => setViewDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <ChatIcon />
            Sohbet Detayları
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedChat && (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
              <Box>
                <Typography variant="h6" gutterBottom>
                  {selectedChat.subject}
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
                  <Chip
                    icon={getStatusIcon(selectedChat.status)}
                    label={statuses.find(s => s.value === selectedChat.status)?.label}
                    color={getStatusColor(selectedChat.status) as any}
                  />
                  {selectedChat.isMonitored && (
                    <Chip
                      icon={<SupervisorAccountIcon />}
                      label="İzleniyor"
                      color="warning"
                    />
                  )}
                </Box>
              </Box>
              
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 3 }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Kullanıcı</Typography>
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                      {selectedChat.user.firstName} {selectedChat.user.lastName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedChat.user.email}
                    </Typography>
                  </Box>
                </Box>
                
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Danışman</Typography>
                  <Box sx={{ mt: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                      {selectedChat.consultant.firstName} {selectedChat.consultant.lastName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedChat.consultant.email}
                    </Typography>
                    {selectedChat.consultant.specialization && (
                      <Typography variant="body2" color="text.secondary">
                        Uzmanlık: {selectedChat.consultant.specialization}
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>
              
              <Box>
                <Typography variant="subtitle2" color="text.secondary">Mesajlar ({selectedChat.messages.length})</Typography>
                <Paper sx={{ mt: 1, maxHeight: 300, overflow: 'auto' }}>
                  <List>
                    {selectedChat.messages.map((message, index) => (
                      <ListItem key={message.id} divider={index < selectedChat.messages.length - 1}>
                        <ListItemAvatar>
                          <Avatar sx={{ 
                            bgcolor: message.isAdminMessage ? 'error.main' : 
                                     message.sender.role === 'CONSULTANT' ? 'secondary.main' : 'primary.main'
                          }}>
                            {message.isAdminMessage ? <SupervisorAccountIcon /> :
                             message.sender.role === 'CONSULTANT' ? <BusinessIcon /> : <PersonIcon />}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Typography variant="subtitle2">
                                {message.sender.firstName} {message.sender.lastName}
                              </Typography>
                              {message.isAdminMessage && (
                                <Chip label="Admin" color="error" size="small" />
                              )}
                              <Typography variant="caption" color="text.secondary">
                                {formatDate(message.createdAt)}
                              </Typography>
                            </Box>
                          }
                          secondary={message.content}
                        />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              </Box>
              
              {selectedChat.adminNotes && (
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">Admin Notları</Typography>
                  <Paper sx={{ p: 2, mt: 1, bgcolor: 'warning.50' }}>
                    <Typography variant="body2">
                      {selectedChat.adminNotes}
                    </Typography>
                  </Paper>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setViewDialogOpen(false)}>Kapat</Button>
          <Button onClick={handleIntervention} variant="contained" startIcon={<SupervisorAccountIcon />}>
            Müdahale Et
          </Button>
        </DialogActions>
      </Dialog>

      {/* Intervention Dialog */}
      <Dialog open={interventionDialogOpen} onClose={() => setInterventionDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Sohbete Müdahale Et</DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
            <TextField
              label="Müdahale Mesajı *"
              value={interventionMessage}
              onChange={(e) => setInterventionMessage(e.target.value)}
              multiline
              rows={4}
              fullWidth
              placeholder="Sohbete gönderilecek admin mesajını yazın..."
            />
            <TextField
              label="Admin Notları"
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              multiline
              rows={3}
              fullWidth
              placeholder="Bu sohbet hakkında notlarınızı yazın..."
            />
            <Alert severity="info">
              Bu mesaj sohbete admin mesajı olarak gönderilecek ve tüm katılımcılar tarafından görülecektir.
            </Alert>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setInterventionDialogOpen(false)}>İptal</Button>
          <Button 
            onClick={handleSendIntervention} 
            variant="contained" 
            disabled={loading || !interventionMessage.trim()}
            startIcon={<SendIcon />}
          >
            {loading ? 'Gönderiliyor...' : 'Gönder'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ChatManagement;