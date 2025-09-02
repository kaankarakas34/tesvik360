import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Avatar,
  Badge,
  Chip,
  CircularProgress,
  Alert,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Autocomplete
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useAuth } from '../../contexts/AuthContext';
import chatService, { ChatRoom } from '../../services/chatService';
import { apiRequest } from '../../services/api';

interface ChatListProps {
  onChatSelect: (chatRoom: ChatRoom) => void;
  selectedChatId?: string;
}

interface Participant {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  specialization?: string;
}

interface Consultant {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  specialization?: string;
}

const ChatList: React.FC<ChatListProps> = ({ onChatSelect, selectedChatId }) => {
  const { user } = useAuth();
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [consultants, setConsultants] = useState<Consultant[]>([]);
  const [selectedConsultant, setSelectedConsultant] = useState<Consultant | null>(null);
  const [chatSubject, setChatSubject] = useState('');
  const [creating, setCreating] = useState(false);

  // Load chat rooms
  const loadChatRooms = async () => {
    try {
      setLoading(true);
      const data = await chatService.getChatRooms();
      setChatRooms(data.chatRooms);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Sohbetler yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Load consultants for new chat
  const loadConsultants = async () => {
    try {
      const response = await apiRequest('/api/users/consultants', {
        method: 'GET'
      });
      setConsultants(response.data.consultants || []);
    } catch (err) {
      console.error('Error loading consultants:', err);
    }
  };

  // Create new chat room
  const handleCreateChat = async () => {
    if (!selectedConsultant) return;

    try {
      setCreating(true);
      const data = await chatService.createChatRoom({
        consultantId: selectedConsultant.id,
        subject: chatSubject || 'Danışmanlık Görüşmesi'
      });
      
      // Add new chat room to list
      setChatRooms(prev => [data.chatRoom, ...prev]);
      
      // Select the new chat room
      onChatSelect(data.chatRoom);
      
      // Close dialog and reset form
      setNewChatOpen(false);
      setSelectedConsultant(null);
      setChatSubject('');
    } catch (err: any) {
      setError(err.message || 'Sohbet oluşturulurken hata oluştu');
    } finally {
      setCreating(false);
    }
  };

  // Filter chat rooms based on search
  const filteredChatRooms = chatRooms.filter(chatRoom => {
    const otherParticipant = user?.id === chatRoom.userId ? chatRoom.consultant : chatRoom.user;
    const participantName = `${otherParticipant.firstName} ${otherParticipant.lastName}`.toLowerCase();
    const subject = chatRoom.subject.toLowerCase();
    const search = searchTerm.toLowerCase();
    
    return participantName.includes(search) || subject.includes(search);
  });

  // Setup socket listeners
  useEffect(() => {
    if (!chatService.isSocketConnected()) return;

    // Listen for new chat rooms
    chatService.onNewChatRoom((data: any) => {
      setChatRooms(prev => [data.chatRoom, ...prev]);
    });

    // Listen for new messages to update last message
    chatService.onNewMessage((message: any) => {
      setChatRooms(prev => prev.map(chatRoom => {
        if (chatRoom.id === message.chatId) {
          return {
            ...chatRoom,
            messages: [message],
            updatedAt: message.createdAt
          };
        }
        return chatRoom;
      }));
    });

    return () => {
      chatService.removeAllListeners();
    };
  }, []);

  // Load data on mount
  useEffect(() => {
    loadChatRooms();
    loadConsultants();
  }, []);

  const formatLastMessageTime = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), {
      addSuffix: true,
      locale: tr
    });
  };

  const getLastMessage = (chatRoom: ChatRoom) => {
    if (chatRoom.messages && chatRoom.messages.length > 0) {
      return chatRoom.messages[0];
    }
    return null;
  };

  const getOtherParticipant = (chatRoom: ChatRoom): Participant => {
    return user?.id === chatRoom.userId ? chatRoom.consultant : chatRoom.user;
  };

  return (
    <Paper elevation={2} sx={{ height: '600px', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
          Sohbetler
        </Typography>
        
        {/* Search */}
        <TextField
          fullWidth
          size="small"
          placeholder="Sohbet ara..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: 3
            }
          }}
        />
      </Box>

      {/* Chat List */}
      <Box sx={{ flex: 1, overflow: 'hidden' }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Box sx={{ p: 2 }}>
            <Alert severity="error">{error}</Alert>
          </Box>
        ) : filteredChatRooms.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              {searchTerm ? 'Arama kriterinize uygun sohbet bulunamadı' : 'Henüz sohbetiniz yok'}
            </Typography>
          </Box>
        ) : (
          <List sx={{ overflow: 'auto', height: '100%' }}>
            {filteredChatRooms.map((chatRoom) => {
              const otherParticipant = getOtherParticipant(chatRoom);
              const lastMessage = getLastMessage(chatRoom);
              const isSelected = selectedChatId === chatRoom.id;

              return (
                <ListItem key={chatRoom.id} disablePadding>
                  <ListItemButton
                    selected={isSelected}
                    onClick={() => onChatSelect(chatRoom)}
                    sx={{
                      py: 1.5,
                      px: 2,
                      '&.Mui-selected': {
                        bgcolor: 'primary.50',
                        borderRight: 3,
                        borderRightColor: 'primary.main'
                      }
                    }}
                  >
                    <ListItemAvatar>
                      <Badge
                        color="success"
                        variant="dot"
                        invisible={true} // You can implement online status later
                      >
                        <Avatar src={otherParticipant.avatar}>
                          {otherParticipant.firstName[0]}{otherParticipant.lastName[0]}
                        </Avatar>
                      </Badge>
                    </ListItemAvatar>
                    
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {otherParticipant.firstName} {otherParticipant.lastName}
                          </Typography>
                          {lastMessage && (
                            <Typography variant="caption" color="text.secondary">
                              {formatLastMessageTime(lastMessage.createdAt)}
                            </Typography>
                          )}
                        </Box>
                      }
                      secondary={
                        <Box>
                          {otherParticipant.specialization && (
                            <Chip 
                              label={otherParticipant.specialization} 
                              size="small" 
                              sx={{ mb: 0.5, height: 20, fontSize: '0.7rem' }}
                            />
                          )}
                          <Typography 
                            variant="body2" 
                            color="text.secondary"
                            sx={{ 
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            {lastMessage ? lastMessage.content : chatRoom.subject}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        )}
      </Box>

      {/* New Chat FAB */}
      <Fab
        color="primary"
        size="medium"
        onClick={() => setNewChatOpen(true)}
        sx={{
          position: 'absolute',
          bottom: 16,
          right: 16
        }}
      >
        <AddIcon />
      </Fab>

      {/* New Chat Dialog */}
      <Dialog 
        open={newChatOpen} 
        onClose={() => setNewChatOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Yeni Sohbet Başlat</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 1 }}>
            <Autocomplete
              options={consultants}
              getOptionLabel={(option) => `${option.firstName} ${option.lastName}`}
              value={selectedConsultant}
              onChange={(_, newValue) => setSelectedConsultant(newValue)}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Danışman Seçin"
                  fullWidth
                  margin="normal"
                />
              )}
              renderOption={(props, option) => (
                <Box component="li" {...props}>
                  <Avatar 
                    src={option.avatar} 
                    sx={{ width: 32, height: 32, mr: 2 }}
                  >
                    {option.firstName[0]}
                  </Avatar>
                  <Box>
                    <Typography variant="body2">
                      {option.firstName} {option.lastName}
                    </Typography>
                    {option.specialization && (
                      <Typography variant="caption" color="text.secondary">
                        {option.specialization}
                      </Typography>
                    )}
                  </Box>
                </Box>
              )}
            />
            
            <TextField
              fullWidth
              label="Konu (İsteğe bağlı)"
              value={chatSubject}
              onChange={(e) => setChatSubject(e.target.value)}
              margin="normal"
              placeholder="Danışmanlık konusunu belirtin..."
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewChatOpen(false)}>İptal</Button>
          <Button 
            onClick={handleCreateChat}
            variant="contained"
            disabled={!selectedConsultant || creating}
          >
            {creating ? <CircularProgress size={20} /> : 'Sohbet Başlat'}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default ChatList;