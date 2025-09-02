import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  IconButton,
  List,
  ListItem,
  Avatar,
  Chip,
  Divider,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  Send as SendIcon,
  AttachFile as AttachFileIcon,
  MoreVert as MoreVertIcon
} from '@mui/icons-material';
import { formatDistanceToNow } from 'date-fns';
import { tr } from 'date-fns/locale';
import { useAuth } from '../../contexts/AuthContext';
import chatService, { Message, ChatRoom } from '../../services/chatService';

interface ChatWindowProps {
  chatRoom: ChatRoom;
  onClose?: () => void;
}

interface TypingUser {
  userId: string;
  userName: string;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ chatRoom, onClose }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<number | null>(null);

  // Get the other participant (consultant or user)
  const otherParticipant = user?.id === chatRoom.userId ? chatRoom.consultant : chatRoom.user;

  // Scroll to bottom of messages
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load messages
  const loadMessages = async () => {
    try {
      setLoading(true);
      const data = await chatService.getMessages(chatRoom.id);
      setMessages(data.messages);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Mesajlar yüklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  // Send message
  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending) return;

    try {
      setSending(true);
      await chatService.sendMessage(chatRoom.id, {
        content: newMessage.trim(),
        type: 'text'
      });
      setNewMessage('');
      setError(null);
      
      // Stop typing indicator
      if (isTyping) {
        chatService.stopTyping(chatRoom.id, user!.id);
        setIsTyping(false);
      }
    } catch (err: any) {
      setError(err.message || 'Mesaj gönderilirken hata oluştu');
    } finally {
      setSending(false);
    }
  };

  // Handle typing
  const handleTyping = (value: string) => {
    setNewMessage(value);

    if (value.trim() && !isTyping) {
      setIsTyping(true);
      chatService.startTyping(chatRoom.id, user!.id, `${user!.firstName} ${user!.lastName}`);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set new timeout to stop typing
    typingTimeoutRef.current = window.setTimeout(() => {
       if (isTyping) {
         setIsTyping(false);
         chatService.stopTyping(chatRoom.id, user!.id);
       }
     }, 3000);
  };

  // Handle key press
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Setup socket listeners
  useEffect(() => {
    if (!chatService.isSocketConnected()) return;

    // Join chat room
    chatService.joinChatRoom(chatRoom.id);

    // Listen for new messages
    chatService.onNewMessage((message: Message) => {
      if (message.chatRoomId === chatRoom.id) {
        setMessages(prev => [...prev, message]);
      }
    });

    // Listen for typing indicators
    chatService.onUserTyping((data: TypingUser) => {
      if (data.userId !== user?.id) {
        setTypingUsers(prev => {
          const exists = prev.find(u => u.userId === data.userId);
          if (!exists) {
            return [...prev, data];
          }
          return prev;
        });
      }
    });

    chatService.onUserStoppedTyping((data: { userId: string }) => {
      setTypingUsers(prev => prev.filter(u => u.userId !== data.userId));
    });

    // Listen for errors
    chatService.onMessageError((error: any) => {
      setError(error.error || 'Bir hata oluştu');
    });

    return () => {
      chatService.leaveChatRoom(chatRoom.id);
      chatService.removeAllListeners();
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [chatRoom.id, user?.id]);

  // Load messages on mount
  useEffect(() => {
    loadMessages();
  }, [chatRoom.id]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Mark messages as read when chat opens
  useEffect(() => {
    const markAsRead = async () => {
      try {
        await chatService.markAsRead(chatRoom.id);
      } catch (err) {
        console.error('Error marking messages as read:', err);
      }
    };

    markAsRead();
  }, [chatRoom.id]);

  const formatMessageTime = (dateString: string) => {
    return formatDistanceToNow(new Date(dateString), {
      addSuffix: true,
      locale: tr
    });
  };

  const isMyMessage = (message: Message) => {
    return message.senderId === user?.id;
  };

  return (
    <Paper 
      elevation={3} 
      sx={{ 
        height: '600px', 
        display: 'flex', 
        flexDirection: 'column',
        bgcolor: 'background.paper'
      }}
    >
      {/* Chat Header */}
      <Box 
        sx={{ 
          p: 2, 
          borderBottom: 1, 
          borderColor: 'divider',
          bgcolor: 'primary.main',
          color: 'primary.contrastText'
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Avatar 
            src={otherParticipant.avatar} 
            sx={{ width: 40, height: 40 }}
          >
            {otherParticipant.firstName[0]}{otherParticipant.lastName[0]}
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {otherParticipant.firstName} {otherParticipant.lastName}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              {chatRoom.subject}
            </Typography>
          </Box>
          <IconButton 
            color="inherit" 
            onClick={onClose}
            sx={{ color: 'primary.contrastText' }}
          >
            <MoreVertIcon />
          </IconButton>
        </Box>
      </Box>

      {/* Messages Area */}
      <Box sx={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
            <CircularProgress />
          </Box>
        ) : error ? (
          <Box sx={{ p: 2 }}>
            <Alert severity="error">{error}</Alert>
          </Box>
        ) : (
          <List sx={{ flex: 1, overflow: 'auto', py: 1 }}>
            {messages.map((message) => (
              <ListItem
                key={message.id}
                sx={{
                  display: 'flex',
                  justifyContent: isMyMessage(message) ? 'flex-end' : 'flex-start',
                  px: 2,
                  py: 0.5
                }}
              >
                <Box
                  sx={{
                    maxWidth: '70%',
                    display: 'flex',
                    flexDirection: isMyMessage(message) ? 'row-reverse' : 'row',
                    alignItems: 'flex-end',
                    gap: 1
                  }}
                >
                  {!isMyMessage(message) && (
                    <Avatar 
                      src={message.sender.avatar} 
                      sx={{ width: 32, height: 32 }}
                    >
                      {message.sender.firstName[0]}
                    </Avatar>
                  )}
                  <Box>
                    <Paper
                      elevation={1}
                      sx={{
                        p: 1.5,
                        bgcolor: isMyMessage(message) ? 'primary.main' : 'grey.100',
                        color: isMyMessage(message) ? 'primary.contrastText' : 'text.primary',
                        borderRadius: 2,
                        borderTopRightRadius: isMyMessage(message) ? 0.5 : 2,
                        borderTopLeftRadius: isMyMessage(message) ? 2 : 0.5
                      }}
                    >
                      <Typography variant="body2">
                        {message.content}
                      </Typography>
                    </Paper>
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        display: 'block', 
                        mt: 0.5, 
                        color: 'text.secondary',
                        textAlign: isMyMessage(message) ? 'right' : 'left'
                      }}
                    >
                      {formatMessageTime(message.createdAt)}
                    </Typography>
                  </Box>
                </Box>
              </ListItem>
            ))}
            
            {/* Typing Indicator */}
            {typingUsers.length > 0 && (
              <ListItem sx={{ px: 2, py: 0.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Avatar sx={{ width: 32, height: 32 }}>
                    {typingUsers[0].userName[0]}
                  </Avatar>
                  <Chip 
                    label={`${typingUsers[0].userName} yazıyor...`}
                    size="small"
                    sx={{ bgcolor: 'grey.100' }}
                  />
                </Box>
              </ListItem>
            )}
            
            <div ref={messagesEndRef} />
          </List>
        )}
      </Box>

      <Divider />

      {/* Message Input */}
      <Box sx={{ p: 2 }}>
        <Box sx={{ display: 'flex', gap: 1, alignItems: 'flex-end' }}>
          <IconButton color="primary">
            <AttachFileIcon />
          </IconButton>
          <TextField
            fullWidth
            multiline
            maxRows={3}
            placeholder="Mesajınızı yazın..."
            value={newMessage}
            onChange={(e) => handleTyping(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={sending}
            variant="outlined"
            size="small"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 3
              }
            }}
          />
          <IconButton 
            color="primary" 
            onClick={handleSendMessage}
            disabled={!newMessage.trim() || sending}
            sx={{ 
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              '&:hover': {
                bgcolor: 'primary.dark'
              },
              '&:disabled': {
                bgcolor: 'grey.300'
              }
            }}
          >
            {sending ? <CircularProgress size={20} /> : <SendIcon />}
          </IconButton>
        </Box>
      </Box>
    </Paper>
  );
};

export default ChatWindow;