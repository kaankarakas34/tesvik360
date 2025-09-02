import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Card,
  CardContent
} from '@mui/material';
import {
  Close as CloseIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  Add as AddIcon,
  Delete as DeleteIcon
} from '@mui/icons-material';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company?: string;
  status?: 'active' | 'inactive' | 'prospect';
  source?: string;
  assignedTo?: string;
  createdAt: string;
  lastContact?: string;
  value?: number;
  isActive: boolean;
  notes?: string;
}

interface CustomerDetailProps {
  open: boolean;
  customer: Customer | null;
  onClose: () => void;
  onSave: (customer: Customer) => void;
  isEditing?: boolean;
}

const CustomerDetail: React.FC<CustomerDetailProps> = ({
  open,
  customer,
  onClose,
  onSave,
  isEditing = false
}) => {
  const [editMode, setEditMode] = useState(isEditing);
  const [formData, setFormData] = useState<Customer>({
    id: '',
    name: '',
    email: '',
    phone: '',
    company: '',
    status: 'prospect',
    source: '',
    assignedTo: '',
    createdAt: new Date().toISOString(),
    lastContact: '',
    value: 0,
    isActive: true,
    notes: ''
  });
  const [newNote, setNewNote] = useState('');

  useEffect(() => {
    if (customer) {
      setFormData(customer);
    } else {
      setFormData({
        id: '',
        name: '',
        email: '',
        phone: '',
        company: '',
        status: 'prospect',
        source: '',
        assignedTo: '',
        createdAt: new Date().toISOString(),
        lastContact: '',
        value: 0,
        isActive: true,
        notes: ''
      });
    }
    setEditMode(isEditing || !customer);
  }, [customer, isEditing]);

  const handleInputChange = (field: keyof Customer, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    const customerToSave = {
      ...formData,
      id: formData.id || `customer_${Date.now()}`
    };
    onSave(customerToSave);
    setEditMode(false);
  };

  const handleCancel = () => {
    if (customer) {
      setFormData(customer);
      setEditMode(false);
    } else {
      onClose();
    }
  };

  const addNote = () => {
    if (newNote.trim()) {
      const currentNotes = formData.notes || '';
      const newNoteText = `${new Date().toLocaleDateString()}: ${newNote.trim()}`;
      const updatedNotes = currentNotes ? `${currentNotes}\n${newNoteText}` : newNoteText;
      handleInputChange('notes', updatedNotes);
      setNewNote('');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'success';
      case 'inactive': return 'error';
      case 'prospect': return 'warning';
      default: return 'default';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { minHeight: '600px' }
      }}
    >
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">
            {customer ? (editMode ? 'Müşteriyi Düzenle' : 'Müşteri Detayları') : 'Yeni Müşteri'}
          </Typography>
          <Box>
            {customer && !editMode && (
              <IconButton onClick={() => setEditMode(true)} color="primary">
                <EditIcon />
              </IconButton>
            )}
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <Box>
                <TextField
                  fullWidth
                  label="Müşteri Adı"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  disabled={!editMode}
                  required
                />
              </Box>
              
              <Box>
                <TextField
                  fullWidth
                  label="E-posta"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  disabled={!editMode}
                  required
                />
              </Box>
              
              <Box>
                <TextField
                  fullWidth
                  label="Telefon"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  disabled={!editMode}
                />
              </Box>
              
              <Box>
                <TextField
                  fullWidth
                  label="Şirket"
                  value={formData.company}
                  onChange={(e) => handleInputChange('company', e.target.value)}
                  disabled={!editMode}
                />
              </Box>
              
              <Box>
                <FormControl fullWidth disabled={!editMode}>
                  <InputLabel>Durum</InputLabel>
                  <Select
                    value={formData.status}
                    label="Durum"
                    onChange={(e) => handleInputChange('status', e.target.value)}
                  >
                    <MenuItem value="prospect">Potansiyel</MenuItem>
                    <MenuItem value="active">Aktif</MenuItem>
                    <MenuItem value="inactive">Pasif</MenuItem>
                  </Select>
                </FormControl>
               </Box>
              
              <Box>
                <TextField
                  fullWidth
                  label="Kaynak"
                  value={formData.source}
                  onChange={(e) => handleInputChange('source', e.target.value)}
                  disabled={!editMode}
                  placeholder="Web sitesi, referans, vb."
                />
               </Box>
              
              <Box sx={{ gridColumn: '1 / -1' }}>
                <TextField
                  fullWidth
                  label="Atanan Kişi"
                  value={formData.assignedTo}
                  onChange={(e) => handleInputChange('assignedTo', e.target.value)}
                  disabled={!editMode}
                />
               </Box>
             </Box>
           </Box>

          <Box sx={{ width: { xs: '100%', md: '300px' } }}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  İstatistikler
                </Typography>
                
                <Box mb={2}>
                  <Typography variant="body2" color="textSecondary">
                    Durum
                  </Typography>
                  <Chip
                   label={formData.status === 'active' ? 'Aktif' : formData.status === 'inactive' ? 'Pasif' : 'Potansiyel'}        
                   color={getStatusColor(formData.status || 'prospect') as any}
                   size="small"
                 />
                </Box>
                
                <Box mb={2}>
                  <Typography variant="body2" color="textSecondary">
                    Toplam Değer
                  </Typography>
                  <Typography variant="h6">
                    {formatCurrency(formData.value || 0)}
                  </Typography>
                </Box>
                
                <Box>
                  <Typography variant="body2" color="textSecondary">
                    Son İletişim
                  </Typography>
                  <Typography variant="body1">
                    {formData.lastContact ? new Date(formData.lastContact).toLocaleDateString('tr-TR') : 'Henüz iletişim yok'}
                  </Typography>
                </Box>
              </CardContent>
             </Card>
           </Box>

          {/* Notlar */}
          <Box>
            <Divider sx={{ my: 2 }} />
            <Typography variant="h6" gutterBottom>
              Notlar
            </Typography>
            
            {editMode && (
              <Box sx={{ mb: 2, display: 'flex', gap: 1 }}>
                <TextField
                  fullWidth
                  size="small"
                  placeholder="Yeni not ekle..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      addNote();
                    }
                  }}
                />
                <Button
                  variant="contained"
                  size="small"
                  onClick={addNote}
                  disabled={!newNote.trim()}
                >
                  Ekle
                </Button>
              </Box>
            )}
            
            {editMode ? (
              <TextField
                fullWidth
                multiline
                rows={4}
                label="Notlar"
                value={formData.notes || ''}
                onChange={(e) => handleInputChange('notes', e.target.value)}
                placeholder="Müşteri notlarını buraya yazın..."
              />
            ) : (
              <Box
                sx={{
                  minHeight: '100px',
                  p: 2,
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 1,
                  backgroundColor: 'grey.50'
                }}
              >
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}>
                  {formData.notes || 'Henüz not eklenmemiş'}
                </Typography>
              </Box>
            )}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions>
        {editMode ? (
          <>
            <Button onClick={handleCancel} startIcon={<CancelIcon />}>
              İptal
            </Button>
            <Button 
              onClick={handleSave} 
              variant="contained" 
              startIcon={<SaveIcon />}
              disabled={!formData.name || !formData.email}
            >
              Kaydet
            </Button>
          </>
        ) : (
          <Button onClick={onClose}>
            Kapat
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default CustomerDetail;