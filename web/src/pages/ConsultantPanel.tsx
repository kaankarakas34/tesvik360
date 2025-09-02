import React from 'react';
import {
  Box,
  Container,
  Typography,
  Paper
} from '@mui/material';
import TicketSystem from '../components/admin/TicketSystem';

const ConsultantPanel: React.FC = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom fontWeight="bold">
          Danışman Paneli
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Size atanan destek talepleri ve sorular
        </Typography>
      </Box>

      {/* Ticket System */}
      <Paper sx={{ p: 3 }}>
        <TicketSystem userRole="consultant" currentUser="Danışman Kullanıcı" />
      </Paper>
    </Container>
  );
};

export default ConsultantPanel;