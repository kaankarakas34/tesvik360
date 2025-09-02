import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Chip,
  Avatar,
  Tabs,
  Tab,
  Badge,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert
} from '@mui/material';
import {
  People,
  Chat,
  TrendingUp,
  AttachMoney,
  QuestionAnswer,
  CheckCircle,
  Schedule,
  Send
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';

interface Client {
  id: string;
  name: string;
  email: string;
  company: string;
  lastContact: string;
  status: 'active' | 'pending' | 'inactive';
  totalIncentives: number;
}

interface ChatHistory {
  id: string;
  clientName: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
}

interface Question {
  id: string;
  clientName: string;
  question: string;
  timestamp: string;
  status: 'pending' | 'answered';
  priority: 'high' | 'medium' | 'low';
}

const ConsultantDashboard: React.FC = () => {
  const { user } = useAuth();
  const [tabValue, setTabValue] = useState(0);
  const [clients, setClients] = useState<Client[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatHistory[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<Question | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [stats, setStats] = useState({
    totalClients: 0,
    activeChats: 0,
    monthlyEarnings: 0,
    pendingQuestions: 0
  });

  useEffect(() => {
    fetchConsultantData();
  }, []);

  const fetchConsultantData = async () => {
    // Mock data - gerçek uygulamada API'den gelecek
    const mockClients: Client[] = [
      {
        id: '1',
        name: 'Ahmet Yılmaz',
        email: 'ahmet@example.com',
        company: 'ABC Teknoloji',
        lastContact: '2024-01-15',
        status: 'active',
        totalIncentives: 3
      },
      {
        id: '2',
        name: 'Fatma Kaya',
        email: 'fatma@example.com',
        company: 'XYZ İnşaat',
        lastContact: '2024-01-14',
        status: 'pending',
        totalIncentives: 1
      }
    ];

    const mockChatHistory: ChatHistory[] = [
      {
        id: '1',
        clientName: 'Ahmet Yılmaz',
        lastMessage: 'Teşvik başvurum hakkında bilgi alabilir miyim?',
        timestamp: '2024-01-15 14:30',
        unreadCount: 2
      },
      {
        id: '2',
        clientName: 'Fatma Kaya',
        lastMessage: 'Teşekkürler, çok yardımcı oldunuz.',
        timestamp: '2024-01-14 16:45',
        unreadCount: 0
      }
    ];

    const mockQuestions: Question[] = [
      {
        id: '1',
        clientName: 'Ahmet Yılmaz',
        question: 'AR-GE teşviki için gerekli belgeler nelerdir?',
        timestamp: '2024-01-15 10:00',
        status: 'pending',
        priority: 'high'
      },
      {
        id: '2',
        clientName: 'Fatma Kaya',
        question: 'İstihdam teşviki başvuru süreci nasıl işliyor?',
        timestamp: '2024-01-14 15:30',
        status: 'answered',
        priority: 'medium'
      }
    ];

    setClients(mockClients);
    setChatHistory(mockChatHistory);
    setQuestions(mockQuestions);
    setStats({
      totalClients: mockClients.length,
      activeChats: mockChatHistory.filter(chat => chat.unreadCount > 0).length,
      monthlyEarnings: 15000,
      pendingQuestions: mockQuestions.filter(q => q.status === 'pending').length
    });
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleAnswerQuestion = (question: Question) => {
    setSelectedQuestion(question);
    setDialogOpen(true);
  };

  const handleSubmitAnswer = () => {
    if (selectedQuestion && answerText.trim()) {
      // API call to submit answer
      console.log('Answering question:', selectedQuestion.id, 'Answer:', answerText);
      
      // Update question status
      setQuestions(prev => prev.map(q => 
        q.id === selectedQuestion.id 
          ? { ...q, status: 'answered' as const }
          : q
      ));
      
      setDialogOpen(false);
      setAnswerText('');
      setSelectedQuestion(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'pending': return 'warning';
      case 'inactive': return 'error';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom sx={{ color: '#d32f2f', fontWeight: 'bold' }}>
        Danışman Paneli
      </Typography>
      <Typography variant="subtitle1" gutterBottom sx={{ mb: 3 }}>
Hoş geldiniz, {user?.email}
      </Typography>

      {/* İstatistik Kartları */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 3, mb: 4 }}>
        <Card sx={{ background: 'linear-gradient(135deg, #d32f2f 0%, #f44336 100%)', color: 'white' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {stats.totalClients}
                </Typography>
                <Typography variant="body2">
                  Toplam Müşteri
                </Typography>
              </Box>
              <People sx={{ fontSize: 40, opacity: 0.8 }} />
            </Box>
          </CardContent>
        </Card>
        <Card sx={{ background: 'linear-gradient(135deg, #1976d2 0%, #2196f3 100%)', color: 'white' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {stats.activeChats}
                </Typography>
                <Typography variant="body2">
                  Aktif Sohbet
                </Typography>
              </Box>
              <Chat sx={{ fontSize: 40, opacity: 0.8 }} />
            </Box>
          </CardContent>
        </Card>
        <Card sx={{ background: 'linear-gradient(135deg, #388e3c 0%, #4caf50 100%)', color: 'white' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  ₺{stats.monthlyEarnings.toLocaleString()}
                </Typography>
                <Typography variant="body2">
                  Aylık Kazanç
                </Typography>
              </Box>
              <AttachMoney sx={{ fontSize: 40, opacity: 0.8 }} />
            </Box>
          </CardContent>
        </Card>
        <Card sx={{ background: 'linear-gradient(135deg, #f57c00 0%, #ff9800 100%)', color: 'white' }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box>
                <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                  {stats.pendingQuestions}
                </Typography>
                <Typography variant="body2">
                  Bekleyen Soru
                </Typography>
              </Box>
              <QuestionAnswer sx={{ fontSize: 40, opacity: 0.8 }} />
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Tab Yapısı */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={handleTabChange}>
            <Tab 
              label={
                <Badge badgeContent={stats.totalClients} color="primary">
                  Müşterilerim
                </Badge>
              } 
            />
            <Tab 
              label={
                <Badge badgeContent={stats.activeChats} color="error">
                  Sohbet Geçmişi
                </Badge>
              } 
            />
            <Tab 
              label={
                <Badge badgeContent={stats.pendingQuestions} color="warning">
                  Gelen Sorular
                </Badge>
              } 
            />
          </Tabs>
        </Box>

        <CardContent>
          {/* Müşteriler Tab */}
          {tabValue === 0 && (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Müşteri</TableCell>
                    <TableCell>Şirket</TableCell>
                    <TableCell>Son İletişim</TableCell>
                    <TableCell>Durum</TableCell>
                    <TableCell>Teşvik Sayısı</TableCell>
                    <TableCell>İşlemler</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {clients.map((client) => (
                    <TableRow key={client.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Avatar sx={{ bgcolor: '#d32f2f' }}>
                            {client.name.charAt(0)}
                          </Avatar>
                          <Box>
                            <Typography variant="body2" fontWeight="bold">
                              {client.name}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {client.email}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>{client.company}</TableCell>
                      <TableCell>{client.lastContact}</TableCell>
                      <TableCell>
                        <Chip 
                          label={client.status} 
                          color={getStatusColor(client.status) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{client.totalIncentives}</TableCell>
                      <TableCell>
                        <Button size="small" variant="outlined" sx={{ mr: 1 }}>
                          Sohbet
                        </Button>
                        <Button size="small" variant="contained">
                          Detay
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {/* Sohbet Geçmişi Tab */}
          {tabValue === 1 && (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Müşteri</TableCell>
                    <TableCell>Son Mesaj</TableCell>
                    <TableCell>Tarih</TableCell>
                    <TableCell>Okunmamış</TableCell>
                    <TableCell>İşlemler</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {chatHistory.map((chat) => (
                    <TableRow key={chat.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {chat.clientName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 300 }}>
                          {chat.lastMessage}
                        </Typography>
                      </TableCell>
                      <TableCell>{chat.timestamp}</TableCell>
                      <TableCell>
                        {chat.unreadCount > 0 && (
                          <Chip 
                            label={chat.unreadCount} 
                            color="error" 
                            size="small"
                          />
                        )}
                      </TableCell>
                      <TableCell>
                        <Button size="small" variant="contained" startIcon={<Chat />}>
                          Sohbeti Aç
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}

          {/* Gelen Sorular Tab */}
          {tabValue === 2 && (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Müşteri</TableCell>
                    <TableCell>Soru</TableCell>
                    <TableCell>Tarih</TableCell>
                    <TableCell>Öncelik</TableCell>
                    <TableCell>Durum</TableCell>
                    <TableCell>İşlemler</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {questions.map((question) => (
                    <TableRow key={question.id}>
                      <TableCell>
                        <Typography variant="body2" fontWeight="bold">
                          {question.clientName}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 300 }}>
                          {question.question}
                        </Typography>
                      </TableCell>
                      <TableCell>{question.timestamp}</TableCell>
                      <TableCell>
                        <Chip 
                          label={question.priority} 
                          color={getPriorityColor(question.priority) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={question.status === 'pending' ? 'Bekliyor' : 'Cevaplandı'} 
                          color={question.status === 'pending' ? 'warning' : 'success'}
                          size="small"
                          icon={question.status === 'pending' ? <Schedule /> : <CheckCircle />}
                        />
                      </TableCell>
                      <TableCell>
                        {question.status === 'pending' && (
                          <Button 
                            size="small" 
                            variant="contained" 
                            startIcon={<Send />}
                            onClick={() => handleAnswerQuestion(question)}
                          >
                            Cevapla
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Cevap Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Soruyu Cevapla
        </DialogTitle>
        <DialogContent>
          {selectedQuestion && (
            <Box sx={{ mb: 2 }}>
              <Alert severity="info" sx={{ mb: 2 }}>
                <strong>Müşteri:</strong> {selectedQuestion.clientName}<br />
                <strong>Soru:</strong> {selectedQuestion.question}
              </Alert>
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Cevabınız"
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Müşterinin sorusuna detaylı bir cevap yazın..."
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>İptal</Button>
          <Button 
            onClick={handleSubmitAnswer} 
            variant="contained" 
            disabled={!answerText.trim()}
          >
            Cevabı Gönder
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ConsultantDashboard;