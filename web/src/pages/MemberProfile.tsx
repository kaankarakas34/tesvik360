import React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper,
  Card,
  CardContent,
  Avatar,
  Chip,
  Grid
} from '@mui/material';
import {
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon
} from '@mui/icons-material';
import TicketSystem from '../components/admin/TicketSystem';

interface MemberProfileProps {
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    company: string;
    membershipType: string;
    joinDate: string;
  };
}

const MemberProfile: React.FC<MemberProfileProps> = ({ 
  user = {
    id: '1',
    name: 'Ahmet Yılmaz',
    email: 'ahmet@example.com',
    phone: '+90 555 123 4567',
    company: 'ABC Teknoloji',
    membershipType: 'Premium',
    joinDate: '2024-01-15'
  }
}) => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Profil ve Destek
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Profil bilgileriniz ve destek talepleriniz
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', gap: 3, flexDirection: { xs: 'column', md: 'row' } }}>
          {/* Profile Information */}
          <Box sx={{ flex: 1 }}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
                <Avatar sx={{ width: 80, height: 80, mb: 2, bgcolor: 'primary.main' }}>
                  <PersonIcon sx={{ fontSize: 40 }} />
                </Avatar>
                <Typography variant="h6" gutterBottom>
                  {user.name}
                </Typography>
                <Chip 
                  label={user.membershipType} 
                  color="primary" 
                  variant="outlined"
                />
              </Box>
              
              <Box sx={{ space: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EmailIcon sx={{ mr: 2, color: 'text.secondary' }} />
                  <Typography variant="body2">{user.email}</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PhoneIcon sx={{ mr: 2, color: 'text.secondary' }} />
                  <Typography variant="body2">{user.phone}</Typography>
                </Box>
                
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <BusinessIcon sx={{ mr: 2, color: 'text.secondary' }} />
                  <Typography variant="body2">{user.company}</Typography>
                </Box>
                
                <Typography variant="caption" color="text.secondary">
                  Üyelik Tarihi: {user.joinDate}
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Box>

          {/* Support System */}
          <Box sx={{ flex: 2 }}>
          <Paper sx={{ p: 3 }}>
            <TicketSystem userRole="member" currentUser={user.name} />
          </Paper>
        </Box>
        </Box>
    </Container>
  );
};

export default MemberProfile;