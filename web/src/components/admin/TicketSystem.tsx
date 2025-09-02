import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Grid,
  IconButton,
  Tooltip,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Avatar,
  Badge,
  Snackbar,
  Alert
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Reply as ReplyIcon,
  Assignment as AssignmentIcon,
  FilterList as FilterIcon,
  Search as SearchIcon,
  ConfirmationNumber as TicketIcon
} from '@mui/icons-material';

interface Ticket {
  id: string;
  title: string;
  description: string;
  category: 'teknik' | 'genel' | 'fatura' | 'destek' | 'oneri';
  priority: 'dusuk' | 'orta' | 'yuksek' | 'acil';
  status: 'acik' | 'devam_ediyor' | 'beklemede' | 'cozuldu' | 'kapali';
  assignedTo?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  responses: TicketResponse[];
}

interface TicketResponse {
  id: string;
  ticketId: string;
  message: string;
  author: string;
  createdAt: string;
  isInternal: boolean;
}

interface TicketSystemProps {
  userRole?: 'admin' | 'consultant' | 'member';
  currentUser?: string;
}

const TicketSystem: React.FC<TicketSystemProps> = ({ 
  userRole = 'admin', 
  currentUser = 'Mevcut Kullanıcı' 
}) => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [openResponseDialog, setOpenResponseDialog] = useState(false);
  const [openAssignDialog, setOpenAssignDialog] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [selectedConsultant, setSelectedConsultant] = useState<string>('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    category: 'genel' as Ticket['category'],
    priority: 'orta' as Ticket['priority']
  });
  const [newResponse, setNewResponse] = useState({
    message: '',
    isInternal: false
  });

  // Mock danışman listesi
  const consultants = [
    { id: '1', name: 'Ahmet Yılmaz', department: 'Teknik Destek' },
    { id: '2', name: 'Ayşe Kaya', department: 'Müşteri Hizmetleri' },
    { id: '3', name: 'Can Özkan', department: 'Ürün Geliştirme' },
    { id: '4', name: 'Deniz Şahin', department: 'Satış Destek' },
    { id: '5', name: 'Elif Arslan', department: 'Teknik Destek' }
  ];

  // Mock data
  useEffect(() => {
    setTickets([
      {
        id: '1',
        title: 'Sistem giriş sorunu',
        description: 'Kullanıcı adı ve şifre ile giriş yapamıyorum. Sürekli hata alıyorum.',
        category: 'teknik',
        priority: 'yuksek',
        status: 'acik',
        assignedTo: 'Ahmet Yılmaz',
        createdBy: 'Mehmet Demir',
        createdAt: '2024-01-15',
        updatedAt: '2024-01-15',
        responses: []
      },
      {
        id: '2',
        title: 'Fatura düzeltme talebi',
        description: 'Geçen ay ki faturamda hatalı tutar var. Düzeltilmesini istiyorum.',
        category: 'fatura',
        priority: 'orta',
        status: 'devam_ediyor',
        assignedTo: 'Ayşe Kaya',
        createdBy: 'Ali Veli',
        createdAt: '2024-01-14',
        updatedAt: '2024-01-16',
        responses: [
          {
            id: '1',
            ticketId: '2',
            message: 'Fatura detaylarınızı inceliyoruz. En kısa sürede dönüş yapacağız.',
            author: 'Ayşe Kaya',
            createdAt: '2024-01-16',
            isInternal: false
          }
        ]
      },
      {
        id: '3',
        title: 'Yeni özellik önerisi',
        description: 'Mobil uygulama için push notification özelliği eklenebilir mi?',
        category: 'oneri',
        priority: 'dusuk',
        status: 'cozuldu',
        assignedTo: 'Can Özkan',
        createdBy: 'Fatma Şen',
        createdAt: '2024-01-10',
        updatedAt: '2024-01-18',
        responses: [
          {
            id: '2',
            ticketId: '3',
            message: 'Öneriniz değerlendirme sürecine alınmıştır. Geliştirme ekibimizle paylaştık.',
            author: 'Can Özkan',
            createdAt: '2024-01-18',
            isInternal: false
          }
        ]
      }
    ]);
  }, []);

  const handleCreateTicket = () => {
    const ticket: Ticket = {
      id: Date.now().toString(),
      ...newTicket,
      status: 'acik',
      createdBy: currentUser,
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      responses: []
    };
    
    setTickets(prev => [ticket, ...prev]);
    setNewTicket({
      title: '',
      description: '',
      category: 'genel',
      priority: 'orta'
    });
    setOpenDialog(false);
  };

  const handleAddResponse = () => {
    if (!selectedTicket) return;
    
    const response: TicketResponse = {
      id: Date.now().toString(),
      ticketId: selectedTicket.id,
      message: newResponse.message,
      author: currentUser,
      createdAt: new Date().toISOString().split('T')[0],
      isInternal: newResponse.isInternal
    };
    
    // Admin yanıt verdiğinde ticket durumunu güncelle
    let updatedStatus = selectedTicket.status;
    if (userRole === 'admin' && selectedTicket.status === 'acik') {
      updatedStatus = 'devam_ediyor';
    }
    
    setTickets(prev => prev.map(ticket => 
      ticket.id === selectedTicket.id 
        ? { 
            ...ticket, 
            responses: [...ticket.responses, response], 
            updatedAt: new Date().toISOString().split('T')[0],
            status: updatedStatus
          }
        : ticket
    ));
    
    setNewResponse({ message: '', isInternal: false });
    setOpenResponseDialog(false);
  };

  const handleAssignTicket = () => {
    if (!selectedTicket || !selectedConsultant) return;
    
    const consultant = consultants.find(c => c.id === selectedConsultant);
    if (!consultant) return;
    
    setTickets(prev => prev.map(ticket => 
      ticket.id === selectedTicket.id 
        ? { 
            ...ticket, 
            assignedTo: consultant.name,
            updatedAt: new Date().toISOString().split('T')[0],
            status: ticket.status === 'acik' ? 'devam_ediyor' : ticket.status
          }
        : ticket
    ));
    
    // Bildirim gönder
    setSnackbarMessage(`Ticket "${selectedTicket.title}" başarıyla ${consultant.name} adlı danışmana atandı. Danışmana bildirim gönderildi.`);
    setSnackbarOpen(true);
    
    setSelectedConsultant('');
    setOpenAssignDialog(false);
  };

  const getStatusColor = (status: Ticket['status']) => {
    switch (status) {
      case 'acik': return 'error';
      case 'devam_ediyor': return 'warning';
      case 'beklemede': return 'info';
      case 'cozuldu': return 'success';
      case 'kapali': return 'default';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: Ticket['priority']) => {
    switch (priority) {
      case 'acil': return 'error';
      case 'yuksek': return 'warning';
      case 'orta': return 'info';
      case 'dusuk': return 'success';
      default: return 'default';
    }
  };

  const getCategoryLabel = (category: Ticket['category']) => {
    switch (category) {
      case 'teknik': return 'Teknik';
      case 'genel': return 'Genel';
      case 'fatura': return 'Fatura';
      case 'destek': return 'Destek';
      case 'oneri': return 'Öneri';
      default: return category;
    }
  };

  const getStatusLabel = (status: Ticket['status']) => {
    switch (status) {
      case 'acik': return 'Açık';
      case 'devam_ediyor': return 'Devam Ediyor';
      case 'beklemede': return 'Beklemede';
      case 'cozuldu': return 'Çözüldü';
      case 'kapali': return 'Kapalı';
      default: return status;
    }
  };

  const getPriorityLabel = (priority: Ticket['priority']) => {
    switch (priority) {
      case 'acil': return 'Acil';
      case 'yuksek': return 'Yüksek';
      case 'orta': return 'Orta';
      case 'dusuk': return 'Düşük';
      default: return priority;
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesStatus = filterStatus === 'all' || ticket.status === filterStatus;
    const matchesCategory = filterCategory === 'all' || ticket.category === filterCategory;
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Rol bazlı filtreleme
    let matchesRole = true;
    if (userRole === 'consultant') {
      // Danışmanlar sadece kendilerine atanan ticketları görebilir
      matchesRole = ticket.assignedTo === currentUser;
    } else if (userRole === 'member') {
      // Üyeler sadece kendi oluşturdukları ticketları görebilir
      matchesRole = ticket.createdBy === currentUser;
    }
    // Admin'ler tüm ticketları görebilir
    
    return matchesStatus && matchesCategory && matchesSearch && matchesRole;
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1">
            Ticket Sistemi
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            {userRole === 'admin' && 'Yönetici Paneli - Tüm Ticketlar'}
            {userRole === 'consultant' && 'Danışman Paneli - Atanan Ticketlar'}
            {userRole === 'member' && 'Üye Paneli - Sorularım'}
          </Typography>
        </Box>
        {(userRole === 'admin' || userRole === 'member') && (
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setOpenDialog(true)}
          >
            {userRole === 'admin' ? 'Yeni Ticket' : 'Soru Sor'}
          </Button>
        )}
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexDirection: { xs: 'column', md: 'row' } }}>
          <Box sx={{ flex: 1 }}>
            <TextField
              fullWidth
              placeholder="Ticket ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />
              }}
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
                <MenuItem value="acik">Açık</MenuItem>
                <MenuItem value="devam_ediyor">Devam Ediyor</MenuItem>
                <MenuItem value="beklemede">Beklemede</MenuItem>
                <MenuItem value="cozuldu">Çözüldü</MenuItem>
                <MenuItem value="kapali">Kapalı</MenuItem>
              </Select>
            </FormControl>
          </Box>
          <Box sx={{ flex: 1 }}>
            <FormControl fullWidth>
              <InputLabel>Kategori</InputLabel>
              <Select
                value={filterCategory}
                label="Kategori"
                onChange={(e) => setFilterCategory(e.target.value)}
              >
                <MenuItem value="all">Tümü</MenuItem>
                <MenuItem value="teknik">Teknik</MenuItem>
                <MenuItem value="genel">Genel</MenuItem>
                <MenuItem value="fatura">Fatura</MenuItem>
                <MenuItem value="destek">Destek</MenuItem>
                <MenuItem value="oneri">Öneri</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
      </Paper>

      {/* Tickets List */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 2 }}>
        {filteredTickets.map((ticket) => (
          <Box key={ticket.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h6" component="h3" sx={{ flexGrow: 1, mr: 1 }}>
                    {ticket.title}
                  </Typography>
                  <Chip
                    size="small"
                    label={getStatusLabel(ticket.status)}
                    color={getStatusColor(ticket.status)}
                  />
                </Box>
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {ticket.description.length > 100 
                    ? `${ticket.description.substring(0, 100)}...` 
                    : ticket.description
                  }
                </Typography>
                
                <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
                  <Chip
                    size="small"
                    label={getCategoryLabel(ticket.category)}
                    variant="outlined"
                  />
                  <Chip
                    size="small"
                    label={getPriorityLabel(ticket.priority)}
                    color={getPriorityColor(ticket.priority)}
                    variant="outlined"
                  />
                </Box>
                
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                  Oluşturan: {ticket.createdBy}
                </Typography>
                
                {ticket.assignedTo && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1 }}>
                    Atanan: {ticket.assignedTo}
                  </Typography>
                )}
                
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                  Oluşturulma: {ticket.createdAt}
                </Typography>
                
                {ticket.responses.length > 0 && (
                  <Badge badgeContent={ticket.responses.length} color="primary">
                    <Typography variant="caption" color="text.secondary">
                      Yanıtlar
                    </Typography>
                  </Badge>
                )}
              </CardContent>
              
              <Box sx={{ p: 2, pt: 0 }}>
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {(userRole === 'admin' || (userRole === 'consultant' && ticket.assignedTo === currentUser)) && (
                    <Tooltip title="Yanıtla">
                      <IconButton
                        size="small"
                        onClick={() => {
                          setSelectedTicket(ticket);
                          setOpenResponseDialog(true);
                        }}
                      >
                        <ReplyIcon />
                      </IconButton>
                    </Tooltip>
                  )}
                  {userRole === 'admin' && (
                    <>
                      <Tooltip title="Düzenle">
                        <IconButton size="small">
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Ata">
                        <IconButton 
                          size="small"
                          onClick={() => {
                            setSelectedTicket(ticket);
                            setOpenAssignDialog(true);
                          }}
                        >
                          <AssignmentIcon />
                        </IconButton>
                      </Tooltip>
                    </>
                  )}
                </Box>
              </Box>
            </Card>
          </Box>
        ))}
      </Box>

      {/* Create Ticket Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Yeni Ticket Oluştur</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <TextField
              fullWidth
              label="Başlık"
              value={newTicket.title}
              onChange={(e) => setNewTicket(prev => ({ ...prev, title: e.target.value }))}
              sx={{ mb: 2 }}
            />
            
            <TextField
              fullWidth
              label="Açıklama"
              multiline
              rows={4}
              value={newTicket.description}
              onChange={(e) => setNewTicket(prev => ({ ...prev, description: e.target.value }))}
              sx={{ mb: 2 }}
            />
            
            <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', md: 'row' } }}>
              <Box sx={{ flex: 1 }}>
                <FormControl fullWidth>
                  <InputLabel>Kategori</InputLabel>
                  <Select
                    value={newTicket.category}
                    label="Kategori"
                    onChange={(e) => setNewTicket(prev => ({ ...prev, category: e.target.value as Ticket['category'] }))}
                  >
                    <MenuItem value="teknik">Teknik</MenuItem>
                    <MenuItem value="genel">Genel</MenuItem>
                    <MenuItem value="fatura">Fatura</MenuItem>
                    <MenuItem value="destek">Destek</MenuItem>
                    <MenuItem value="oneri">Öneri</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Box sx={{ flex: 1 }}>
                <FormControl fullWidth>
                  <InputLabel>Öncelik</InputLabel>
                  <Select
                    value={newTicket.priority}
                    label="Öncelik"
                    onChange={(e) => setNewTicket(prev => ({ ...prev, priority: e.target.value as Ticket['priority'] }))}
                  >
                    <MenuItem value="dusuk">Düşük</MenuItem>
                    <MenuItem value="orta">Orta</MenuItem>
                    <MenuItem value="yuksek">Yüksek</MenuItem>
                    <MenuItem value="acil">Acil</MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>İptal</Button>
          <Button 
            onClick={handleCreateTicket} 
            variant="contained"
            disabled={!newTicket.title || !newTicket.description}
          >
            Oluştur
          </Button>
        </DialogActions>
      </Dialog>

      {/* Response Dialog */}
      <Dialog open={openResponseDialog} onClose={() => setOpenResponseDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Ticket Yanıtla: {selectedTicket?.title}
        </DialogTitle>
        <DialogContent>
          {selectedTicket && (
            <Box sx={{ pt: 1 }}>
              {/* Existing Responses */}
              {selectedTicket.responses.length > 0 && (
                <Box sx={{ mb: 3 }}>
                  <Typography variant="h6" sx={{ mb: 2 }}>Mevcut Yanıtlar</Typography>
                  <List>
                    {selectedTicket.responses.map((response, index) => (
                      <React.Fragment key={response.id}>
                        <ListItem alignItems="flex-start">
                          <Avatar sx={{ mr: 2 }}>
                            {response.author.charAt(0)}
                          </Avatar>
                          <ListItemText
                            primary={
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Typography variant="subtitle2">
                                  {response.author}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {response.createdAt}
                                </Typography>
                                {response.isInternal && (
                                  <Chip size="small" label="İç Not" color="warning" />
                                )}
                              </Box>
                            }
                            secondary={response.message}
                          />
                        </ListItem>
                        {index < selectedTicket.responses.length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                </Box>
              )}
              
              {/* New Response */}
              <Typography variant="h6" sx={{ mb: 2 }}>Yeni Yanıt</Typography>
              <TextField
                fullWidth
                label="Yanıt"
                multiline
                rows={4}
                value={newResponse.message}
                onChange={(e) => setNewResponse(prev => ({ ...prev, message: e.target.value }))}
                sx={{ mb: 2 }}
              />
              
              {(userRole === 'admin' || userRole === 'consultant') && (
                <FormControl component="fieldset">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Typography variant="body2">Yanıt Türü:</Typography>
                    <Button
                      variant={!newResponse.isInternal ? "contained" : "outlined"}
                      size="small"
                      onClick={() => setNewResponse(prev => ({ ...prev, isInternal: false }))}
                    >
                      Genel
                    </Button>
                    <Button
                      variant={newResponse.isInternal ? "contained" : "outlined"}
                      size="small"
                      onClick={() => setNewResponse(prev => ({ ...prev, isInternal: true }))}
                    >
                      İç Not
                    </Button>
                  </Box>
                </FormControl>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenResponseDialog(false)}>İptal</Button>
          <Button 
            onClick={handleAddResponse} 
            variant="contained"
            disabled={!newResponse.message}
          >
            Yanıtla
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assign Ticket Dialog */}
      <Dialog open={openAssignDialog} onClose={() => setOpenAssignDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Ticket Atama</DialogTitle>
        <DialogContent>
          {selectedTicket && (
            <Box sx={{ pt: 1 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {selectedTicket.title}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                {selectedTicket.description}
              </Typography>
              
              <FormControl fullWidth>
                <InputLabel>Danışman Seçin</InputLabel>
                <Select
                  value={selectedConsultant}
                  label="Danışman Seçin"
                  onChange={(e) => setSelectedConsultant(e.target.value)}
                >
                  {consultants.map((consultant) => (
                    <MenuItem key={consultant.id} value={consultant.id}>
                      <Box>
                        <Typography variant="body1">{consultant.name}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {consultant.department}
                        </Typography>
                      </Box>
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAssignDialog(false)}>İptal</Button>
          <Button 
            onClick={handleAssignTicket} 
            variant="contained"
            disabled={!selectedConsultant}
          >
            Ata
          </Button>
        </DialogActions>
       </Dialog>

       {/* Notification Snackbar */}
       <Snackbar
         open={snackbarOpen}
         autoHideDuration={6000}
         onClose={() => setSnackbarOpen(false)}
         anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
       >
         <Alert
           onClose={() => setSnackbarOpen(false)}
           severity="success"
           variant="filled"
           sx={{ width: '100%' }}
         >
           {snackbarMessage}
         </Alert>
       </Snackbar>
    </Box>
  );
};

export default TicketSystem;