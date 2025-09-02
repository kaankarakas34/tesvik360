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
  Rating,
  LinearProgress,
  Grid
} from '@mui/material';
import {
  Visibility as ViewIcon,
  Edit as EditIcon,
  Check as ApproveIcon,
  Close as RejectIcon,
  Assignment as AssignIcon,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  School as EducationIcon,
  Work as ExperienceIcon,
  Star as StarIcon
} from '@mui/icons-material';

interface ConsultantApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  education: string;
  experience: string;
  specialization: string[];
  cv: string;
  coverLetter: string;
  status: 'pending' | 'reviewing' | 'approved' | 'rejected';
  rating?: number;
  notes?: string;
  appliedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

const ConsultantApplicationPool: React.FC = () => {
  const [applications, setApplications] = useState<ConsultantApplication[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<ConsultantApplication | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [reviewNotes, setReviewNotes] = useState('');
  const [rating, setRating] = useState<number | null>(null);

  // Mock data
  useEffect(() => {
    setApplications([
      {
        id: '1',
        name: 'Dr. Mehmet Özkan',
        email: 'mehmet.ozkan@email.com',
        phone: '+90 555 123 4567',
        education: 'İstanbul Üniversitesi - İşletme Doktora',
        experience: '15 yıl danışmanlık deneyimi',
        specialization: ['Teşvik Danışmanlığı', 'Proje Yönetimi', 'Mali Müşavirlik'],
        cv: 'mehmet_ozkan_cv.pdf',
        coverLetter: 'Uzun yıllardır teşvik danışmanlığı alanında çalışıyorum. Şirketinizde deneyimlerimi paylaşmak istiyorum.',
        status: 'pending',
        appliedAt: '2024-01-15'
      },
      {
        id: '2',
        name: 'Ayşe Kaya',
        email: 'ayse.kaya@email.com',
        phone: '+90 555 987 6543',
        education: 'ODTÜ - Endüstri Mühendisliği Yüksek Lisans',
        experience: '8 yıl proje danışmanlığı',
        specialization: ['AR-GE Projeleri', 'Teknoloji Transferi', 'İnovasyon Yönetimi'],
        cv: 'ayse_kaya_cv.pdf',
        coverLetter: 'AR-GE ve inovasyon alanında uzmanım. Teknoloji şirketlerine danışmanlık vermek istiyorum.',
        status: 'reviewing',
        rating: 4,
        notes: 'Güçlü teknik geçmiş, AR-GE alanında deneyimli',
        appliedAt: '2024-01-12',
        reviewedAt: '2024-01-16',
        reviewedBy: 'Admin Kullanıcı'
      },
      {
        id: '3',
        name: 'Can Demir',
        email: 'can.demir@email.com',
        phone: '+90 555 456 7890',
        education: 'Boğaziçi Üniversitesi - Ekonomi Lisans',
        experience: '5 yıl finansal danışmanlık',
        specialization: ['Finansal Planlama', 'Yatırım Danışmanlığı', 'Risk Yönetimi'],
        cv: 'can_demir_cv.pdf',
        coverLetter: 'Finansal danışmanlık alanında uzmanım. KOBİlere destek olmak istiyorum.',
        status: 'approved',
        rating: 5,
        notes: 'Mükemmel referanslar, hemen başlayabilir',
        appliedAt: '2024-01-10',
        reviewedAt: '2024-01-14',
        reviewedBy: 'Admin Kullanıcı'
      }
    ]);
  }, []);

  const handleViewApplication = (application: ConsultantApplication) => {
    setSelectedApplication(application);
    setRating(application.rating || null);
    setReviewNotes(application.notes || '');
    setOpenDialog(true);
  };

  const handleUpdateStatus = (status: ConsultantApplication['status']) => {
    if (!selectedApplication) return;
    
    setApplications(prev => prev.map(app => 
      app.id === selectedApplication.id 
        ? { 
            ...app, 
            status,
            rating: rating || undefined,
            notes: reviewNotes,
            reviewedAt: new Date().toISOString().split('T')[0],
            reviewedBy: 'Admin Kullanıcı'
          }
        : app
    ));
    
    setOpenDialog(false);
    setSelectedApplication(null);
    setRating(null);
    setReviewNotes('');
  };

  const getStatusColor = (status: ConsultantApplication['status']) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'reviewing': return 'info';
      case 'approved': return 'success';
      case 'rejected': return 'error';
      default: return 'default';
    }
  };

  const getStatusLabel = (status: ConsultantApplication['status']) => {
    switch (status) {
      case 'pending': return 'Beklemede';
      case 'reviewing': return 'İnceleniyor';
      case 'approved': return 'Onaylandı';
      case 'rejected': return 'Reddedildi';
      default: return status;
    }
  };

  const filteredApplications = applications.filter(app => {
    const matchesStatus = filterStatus === 'all' || app.status === filterStatus;
    const matchesSearch = app.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         app.specialization.some(spec => spec.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  const getProgressValue = (status: ConsultantApplication['status']) => {
    switch (status) {
      case 'pending': return 25;
      case 'reviewing': return 50;
      case 'approved': return 100;
      case 'rejected': return 100;
      default: return 0;
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          Danışman Başvuru Havuzu
        </Typography>
        <Typography variant="h6" color="primary">
          {filteredApplications.length} Başvuru
        </Typography>
      </Box>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexDirection: { xs: 'column', md: 'row' } }}>
          <Box sx={{ flex: 1 }}>
            <TextField
              fullWidth
              placeholder="Başvuru ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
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
                <MenuItem value="pending">Beklemede</MenuItem>
                <MenuItem value="reviewing">İnceleniyor</MenuItem>
                <MenuItem value="approved">Onaylandı</MenuItem>
                <MenuItem value="rejected">Reddedildi</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
      </Paper>

      {/* Applications List */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 2 }}>
        {filteredApplications.map((application) => (
          <Box key={application.id}>
            <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                      <PersonIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="h6" component="h3">
                        {application.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {application.email}
                      </Typography>
                    </Box>
                  </Box>
                  <Chip
                    size="small"
                    label={getStatusLabel(application.status)}
                    color={getStatusColor(application.status)}
                  />
                </Box>
                
                <LinearProgress 
                  variant="determinate" 
                  value={getProgressValue(application.status)} 
                  sx={{ mb: 2 }}
                />
                
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <EducationIcon sx={{ mr: 1, fontSize: 16 }} />
                    {application.education}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <ExperienceIcon sx={{ mr: 1, fontSize: 16 }} />
                    {application.experience}
                  </Typography>
                </Box>
                
                <Box sx={{ display: 'flex', gap: 0.5, mb: 2, flexWrap: 'wrap' }}>
                  {application.specialization.map((spec, index) => (
                    <Chip
                      key={index}
                      size="small"
                      label={spec}
                      variant="outlined"
                      color="primary"
                    />
                  ))}
                </Box>
                
                {application.rating && (
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Rating value={application.rating} readOnly size="small" />
                    <Typography variant="caption" sx={{ ml: 1 }}>
                      ({application.rating}/5)
                    </Typography>
                  </Box>
                )}
                
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  Başvuru Tarihi: {application.appliedAt}
                </Typography>
                
                {application.reviewedAt && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                    İnceleme Tarihi: {application.reviewedAt}
                  </Typography>
                )}
              </CardContent>
              
              <Box sx={{ p: 2, pt: 0 }}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<ViewIcon />}
                  onClick={() => handleViewApplication(application)}
                >
                  Detayları Görüntüle
                </Button>
              </Box>
            </Card>
          </Box>
        ))}
      </Box>

      {/* Application Detail Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Danışman Başvuru Detayı: {selectedApplication?.name}
        </DialogTitle>
        <DialogContent>
          {selectedApplication && (
            <Box sx={{ pt: 1 }}>
              <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" gutterBottom>Kişisel Bilgiler</Typography>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Ad Soyad</Typography>
                    <Typography variant="body1">{selectedApplication.name}</Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">E-posta</Typography>
                    <Typography variant="body1">{selectedApplication.email}</Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Telefon</Typography>
                    <Typography variant="body1">{selectedApplication.phone}</Typography>
                  </Box>
                </Box>
                 <Box sx={{ flex: 1 }}>
                  <Typography variant="h6" gutterBottom>Profesyonel Bilgiler</Typography>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Eğitim</Typography>
                    <Typography variant="body1">{selectedApplication.education}</Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Deneyim</Typography>
                    <Typography variant="body1">{selectedApplication.experience}</Typography>
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">Uzmanlık Alanları</Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', mt: 1 }}>
                      {selectedApplication.specialization.map((spec, index) => (
                        <Chip key={index} label={spec} size="small" color="primary" />
                      ))}
                    </Box>
                  </Box>
                </Box>
              </Box>
                
                <Box sx={{ mt: 3 }}>
                  <Typography variant="h6" gutterBottom>Ön Yazı</Typography>
                  <Typography variant="body1" sx={{ mb: 3 }}>
                    {selectedApplication.coverLetter}
                  </Typography>
                  
                  <Typography variant="h6" gutterBottom>Değerlendirme</Typography>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Puan
                    </Typography>
                    <Rating
                      value={rating}
                      onChange={(event, newValue) => setRating(newValue)}
                    />
                  </Box>
                  
                  <TextField
                    fullWidth
                    label="Değerlendirme Notları"
                    multiline
                    rows={3}
                    value={reviewNotes}
                    onChange={(e) => setReviewNotes(e.target.value)}
                    placeholder="Başvuru hakkında notlarınızı yazın..."
                  />
                </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>İptal</Button>
          {selectedApplication?.status !== 'approved' && (
            <Button 
              onClick={() => handleUpdateStatus('approved')} 
              variant="contained"
              color="success"
              startIcon={<ApproveIcon />}
            >
              Onayla
            </Button>
          )}
          {selectedApplication?.status !== 'rejected' && (
            <Button 
              onClick={() => handleUpdateStatus('rejected')} 
              variant="contained"
              color="error"
              startIcon={<RejectIcon />}
            >
              Reddet
            </Button>
          )}
          {selectedApplication?.status === 'pending' && (
            <Button 
              onClick={() => handleUpdateStatus('reviewing')} 
              variant="contained"
              color="info"
            >
              İncelemeye Al
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ConsultantApplicationPool;