import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Paper,
  Typography,
  TextField,
  IconButton,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  InputAdornment,
  Chip,
  Card,
  CardContent,
} from '@mui/material';
import {
  Send,
  ArrowBack,
  Person,
  SmartToy,
  Description,
  Assignment,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'consultant';
  timestamp: Date;
}

interface ChatInfo {
  consultantName: string;
  incentiveTitle: string;
  documentNames: string[];
}

const ChatPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  
  // Chat bilgilerini location state'den al veya varsayılan değerler kullan
  const chatInfo: ChatInfo = location.state?.chatInfo || {
    consultantName: 'Ahmet Yılmaz',
    incentiveTitle: 'AR-GE Teşviki',
    documentNames: ['Proje Dosyası', 'Mali Tablolar', 'Personel Listesi']
  };

  useEffect(() => {
    // Başlangıç mesajı
    const welcomeMessage: Message = {
      id: '1',
      text: `Merhaba! ${chatInfo.incentiveTitle} teşviği hakkında size nasıl yardımcı olabilirim?`,
      sender: 'consultant',
      timestamp: new Date()
    };
    setMessages([welcomeMessage]);
  }, [chatInfo.incentiveTitle]);

  const handleSendMessage = () => {
    if (message.trim()) {
      const newMessage: Message = {
        id: Date.now().toString(),
        text: message,
        sender: 'user',
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, newMessage]);
      setMessage('');
      
      // Simüle edilmiş danışman yanıtı
      setTimeout(() => {
        const consultantReply: Message = {
          id: (Date.now() + 1).toString(),
          text: 'Sorunuzu aldım, kısa süre içinde size detaylı bir yanıt vereceğim.',
          sender: 'consultant',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, consultantReply]);
      }, 1000);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper 
        elevation={1} 
        sx={{ 
          p: 2, 
          borderRadius: 0,
          borderBottom: '1px solid #e0e0e0'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton onClick={() => navigate(-1)}>
            <ArrowBack />
          </IconButton>
          <Avatar sx={{ bgcolor: '#d32f2f' }}>
            <Person />
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {chatInfo.consultantName}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Danışman - Çevrimiçi
            </Typography>
          </Box>
        </Box>
      </Paper>

      <Container maxWidth="lg" sx={{ flex: 1, display: 'flex', py: 2, gap: 2 }}>
        {/* Sol Panel - Chat Bilgileri */}
        <Box sx={{ width: 300, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Danışman Bilgisi */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <Avatar sx={{ bgcolor: '#d32f2f' }}>
                  <Person />
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 600 }}>
                    {chatInfo.consultantName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Teşvik Danışmanı
                  </Typography>
                </Box>
              </Box>
              <Chip 
                label="Çevrimiçi" 
                color="success" 
                size="small" 
                sx={{ mb: 1 }}
              />
            </CardContent>
          </Card>

          {/* Teşvik Bilgisi */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Assignment color="primary" />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Teşvik
                </Typography>
              </Box>
              <Typography variant="body1" sx={{ fontWeight: 500 }}>
                {chatInfo.incentiveTitle}
              </Typography>
            </CardContent>
          </Card>

          {/* Belgeler */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Description color="primary" />
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  İlgili Belgeler
                </Typography>
              </Box>
              <List dense>
                {chatInfo.documentNames.map((doc, index) => (
                  <ListItem key={index} sx={{ px: 0 }}>
                    <ListItemAvatar>
                      <Avatar sx={{ width: 32, height: 32, bgcolor: '#f5f5f5' }}>
                        <Description fontSize="small" color="action" />
                      </Avatar>
                    </ListItemAvatar>
                    <ListItemText 
                      primary={doc}
                      primaryTypographyProps={{ variant: 'body2' }}
                    />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Box>

        {/* Sağ Panel - Chat Alanı */}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <Paper 
            elevation={1} 
            sx={{ 
              flex: 1, 
              display: 'flex', 
              flexDirection: 'column',
              borderRadius: 2
            }}
          >
            {/* Mesajlar */}
            <Box sx={{ flex: 1, overflow: 'auto', p: 2 }}>
              <List>
                {messages.map((msg, index) => (
                  <ListItem 
                    key={msg.id}
                    sx={{ 
                      flexDirection: 'column',
                      alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                      px: 0
                    }}
                  >
                    <Box
                      sx={{
                        maxWidth: '70%',
                        bgcolor: msg.sender === 'user' ? '#d32f2f' : '#f5f5f5',
                        color: msg.sender === 'user' ? 'white' : 'text.primary',
                        p: 2,
                        borderRadius: 2,
                        borderTopLeftRadius: msg.sender === 'consultant' ? 0 : 2,
                        borderTopRightRadius: msg.sender === 'user' ? 0 : 2,
                      }}
                    >
                      <Typography variant="body1">{msg.text}</Typography>
                    </Box>
                    <Typography 
                      variant="caption" 
                      color="text.secondary"
                      sx={{ mt: 0.5 }}
                    >
                      {msg.timestamp.toLocaleTimeString('tr-TR', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </Typography>
                  </ListItem>
                ))}
              </List>
            </Box>

            <Divider />

            {/* Mesaj Gönderme Alanı */}
            <Box sx={{ p: 2 }}>
              <TextField
                fullWidth
                multiline
                maxRows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Mesajınızı yazın..."
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton 
                        onClick={handleSendMessage}
                        disabled={!message.trim()}
                        color="primary"
                      >
                        <Send />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                  }
                }}
              />
            </Box>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};

export default ChatPage;