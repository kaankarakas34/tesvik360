import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Alert,
  CircularProgress
} from '@mui/material';
import { useAuth } from '../contexts/AuthContext';
import chatService, { ChatRoom } from '../services/chatService';
import ChatList from '../components/Chat/ChatList';
import ChatWindow from '../components/Chat/ChatWindow';

const Chat: React.FC = () => {
  const { user, token } = useAuth();
  const [selectedChatRoom, setSelectedChatRoom] = useState<ChatRoom | null>(null);
  const [connecting, setConnecting] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Initialize chat service
  useEffect(() => {
    const initializeChat = async () => {
      if (!token || !user) return;

      try {
        setConnecting(true);
        setConnectionError(null);
        
        // Connect to socket server
        await chatService.connect(token);
        
        // Join user's personal room for notifications
        chatService.joinUserRoom(user.id);
        
        console.log('✅ Chat service initialized successfully');
      } catch (error: any) {
        console.error('❌ Failed to initialize chat service:', error);
        setConnectionError(error.message || 'Sohbet servisine bağlanılamadı');
      } finally {
        setConnecting(false);
      }
    };

    initializeChat();

    // Cleanup on unmount
    return () => {
      chatService.disconnect();
    };
  }, [token, user]);

  const handleChatSelect = (chatRoom: ChatRoom) => {
    setSelectedChatRoom(chatRoom);
  };

  const handleChatClose = () => {
    setSelectedChatRoom(null);
  };

  if (connecting) {
    return (
      <Box 
        sx={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '400px',
          flexDirection: 'column',
          gap: 2
        }}
      >
        <CircularProgress size={40} />
        <Typography variant="body1" color="text.secondary">
          Sohbet servisine bağlanıyor...
        </Typography>
      </Box>
    );
  }

  if (connectionError) {
    return (
      <Box sx={{ p: 3 }}>
        <Alert 
          severity="error" 
          action={
            <button 
              onClick={() => window.location.reload()}
              style={{
                background: 'none',
                border: 'none',
                color: 'inherit',
                textDecoration: 'underline',
                cursor: 'pointer'
              }}
            >
              Yeniden Dene
            </button>
          }
        >
          {connectionError}
        </Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Page Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: 'primary.main' }}>
          Sohbetler
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Danışmanlarınızla anlık mesajlaşın
        </Typography>
      </Box>

      {/* Chat Interface */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 2fr' }, gap: 3, height: '600px' }}>
        {/* Chat List */}
        <Box>
          <ChatList 
            onChatSelect={handleChatSelect}
            selectedChatId={selectedChatRoom?.id}
          />
        </Box>

        {/* Chat Window */}
        <Box>
          {selectedChatRoom ? (
            <ChatWindow 
              chatRoom={selectedChatRoom}
              onClose={handleChatClose}
            />
          ) : (
            <Paper 
              elevation={2} 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                bgcolor: 'grey.50'
              }}
            >
              <Box sx={{ textAlign: 'center', p: 4 }}>
                <Typography variant="h6" color="text.secondary" sx={{ mb: 1 }}>
                  Sohbet Seçin
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Mesajlaşmaya başlamak için sol taraftan bir sohbet seçin veya yeni sohbet başlatın
                </Typography>
              </Box>
            </Paper>
          )}
        </Box>
      </Box>
    </Box>
  );
};

export default Chat;