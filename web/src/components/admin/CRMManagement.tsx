import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Tooltip,
  Card,
  CardContent,
  CardActions,
  ToggleButton,
  ToggleButtonGroup,
  Menu,
  ListItemIcon,
  ListItemText,
  Tabs,
  Tab,
  Avatar,
  Divider
} from '@mui/material';
import Papa from 'papaparse';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  useDroppable,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import {
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Business as BusinessIcon,
  TrendingUp as TrendingUpIcon,
  Assignment as AssignmentIcon,
  Person as PersonIcon,
  ViewModule as KanbanIcon,
  TableChart as TableIcon,
  DragIndicator as DragIcon,
  Upload as UploadIcon,
  Download as DownloadIcon,
  CloudUpload as CloudUploadIcon,
  GetApp as GetAppIcon
} from '@mui/icons-material';
import CustomerDetail, { Customer } from './CustomerDetail';

interface DraggableCustomerCardProps {
  customer: Customer;
  onView: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customerId: string) => void;
  formatCurrency: (amount: number) => string;
}

interface DroppableStageProps {
  stage: SalesStage;
  customers: Customer[];
  totalValue: number;
  onAddCustomer: () => void;
  onView: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customerId: string) => void;
  formatCurrency: (amount: number) => string;
}

function DroppableStage({ stage, customers, totalValue, onAddCustomer, onView, onEdit, onDelete, formatCurrency }: DroppableStageProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: stage.id,
  });

  const style = {
    backgroundColor: isOver ? '#f0f0f0' : stage.color,
  };

  return (
    <Paper
      ref={setNodeRef}
      sx={{
        minWidth: 300,
        minHeight: 400,
        p: 2,
        ...style,
        border: isOver ? '2px dashed #1976d2' : '1px solid #e0e0e0',
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          {stage.name}
        </Typography>
        <Chip
          label={customers.length}
          size="small"
          color="primary"
        />
      </Box>
      
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Toplam Değer: {formatCurrency(totalValue)}
      </Typography>
      
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mb: 2 }}>
        {customers.map((customer) => (
          <DraggableCustomerCard
            key={customer.id}
            customer={customer}
            onView={onView}
            onEdit={onEdit}
            onDelete={onDelete}
            formatCurrency={formatCurrency}
          />
        ))}
      </Box>
      
      <Button
        variant="outlined"
        startIcon={<AddIcon />}
        onClick={onAddCustomer}
        fullWidth
        size="small"
      >
        Müşteri Ekle
      </Button>
    </Paper>
  );
}

function DraggableCustomerCard({ customer, onView, onEdit, onDelete, formatCurrency }: DraggableCustomerCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: customer.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      sx={{
        cursor: 'grab',
        '&:hover': {
          boxShadow: 2,
        },
        '&:active': {
          cursor: 'grabbing',
        },
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
          <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: 'primary.main' }}>
            <BusinessIcon fontSize="small" />
          </Avatar>
          <Typography variant="subtitle2" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
            {customer.name}
          </Typography>
          <DragIcon color="action" fontSize="small" />
        </Box>
        
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {customer.email}
        </Typography>
        
        {customer.phone && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {customer.phone}
          </Typography>
        )}
        
        {customer.company && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Sektör: {customer.company}
          </Typography>
        )}
        
        {customer.value && (
          <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'success.main' }}>
            {formatCurrency(customer.value)}
          </Typography>
        )}
        
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 1 }}>
          <Chip
            label={customer.isActive ? 'Aktif' : 'Pasif'}
            color={customer.isActive ? 'success' : 'default'}
            size="small"
          />
        </Box>
      </CardContent>
      
      <CardActions sx={{ p: 1, pt: 0 }}>
        <IconButton size="small" onClick={() => onView(customer)}>
          <ViewIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" onClick={() => onEdit(customer)}>
          <EditIcon fontSize="small" />
        </IconButton>
        <IconButton size="small" color="error" onClick={() => onDelete(customer.id)}>
          <DeleteIcon fontSize="small" />
        </IconButton>
      </CardActions>
    </Card>
  );
}

interface Lead {
  id: string;
  customerId: string;
  title: string;
  status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED_WON' | 'CLOSED_LOST';
  value?: number;
  probability?: number;
  expectedCloseDate?: string;
  createdAt: string;
}

interface Deal {
  id: string;
  customerId: string;
  title: string;
  stage: 'PROSPECTING' | 'QUALIFICATION' | 'PROPOSAL' | 'NEGOTIATION' | 'CLOSED_WON' | 'CLOSED_LOST';
  value: number;
  probability: number;
  expectedCloseDate?: string;
  createdAt: string;
}

interface SalesStage {
  id: string;
  name: string;
  color: string;
  order: number;
}

const SALES_STAGES: SalesStage[] = [
  { id: 'PROSPECTING', name: 'Potansiyel', color: '#e3f2fd', order: 1 },
  { id: 'QUALIFICATION', name: 'Nitelikli', color: '#fff3e0', order: 2 },
  { id: 'PROPOSAL', name: 'Teklif', color: '#f3e5f5', order: 3 },
  { id: 'NEGOTIATION', name: 'Müzakere', color: '#e8f5e8', order: 4 },
  { id: 'CLOSED_WON', name: 'Kazanıldı', color: '#e8f5e8', order: 5 },
  { id: 'CLOSED_LOST', name: 'Kaybedildi', color: '#ffebee', order: 6 }
];

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`crm-tabpanel-${index}`}
      aria-labelledby={`crm-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ p: 3 }}>
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `crm-tab-${index}`,
    'aria-controls': `crm-tabpanel-${index}`,
  };
}

const CRMManagement: React.FC = () => {
  const [currentTab, setCurrentTab] = useState(0);
  const [viewMode, setViewMode] = useState<'table' | 'kanban'>('table');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [dialogType, setDialogType] = useState<'customer' | 'lead' | 'deal'>('customer');
  const [selectedItem, setSelectedItem] = useState<any>(null);
  const [customerDialog, setCustomerDialog] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isEditingCustomer, setIsEditingCustomer] = useState(false);
  const [importMenuAnchor, setImportMenuAnchor] = useState<null | HTMLElement>(null);
  const [exportMenuAnchor, setExportMenuAnchor] = useState<null | HTMLElement>(null);
  const [openImportDialog, setOpenImportDialog] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [customerDetailModal, setCustomerDetailModal] = useState(false);
  const [selectedCustomerForDetail, setSelectedCustomerForDetail] = useState<Customer | null>(null);

  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Mock data
   useEffect(() => {
     setCustomers([
       {
         id: '1',
         name: 'ABC Teknoloji A.Ş.',
         email: 'info@abcteknoloji.com',
         phone: '+90 212 555 0101',
         isActive: true,
         company: 'Teknoloji',
         value: 150000,
         status: 'active' as 'active' | 'inactive' | 'prospect',
         createdAt: '2024-01-15'
       },
       {
         id: '2',
         name: 'XYZ İnşaat Ltd.',
         email: 'contact@xyzinsaat.com',
         phone: '+90 216 555 0202',
         isActive: false,
         company: 'İnşaat',
         value: 75000,
         status: 'inactive' as 'active' | 'inactive' | 'prospect',
         createdAt: '2024-02-20'
       },
       {
         id: '3',
         name: 'DEF Danışmanlık',
         email: 'info@defdanismanlik.com',
         phone: '+90 312 555 0303',
         isActive: true,
         company: 'Danışmanlık',
         value: 200000,
         status: 'active' as 'active' | 'inactive' | 'prospect',
         createdAt: '2024-03-10'
       }
     ]);
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', {
      style: 'currency',
      currency: 'TRY'
    }).format(amount);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handleAddCustomer = () => {
    setDialogType('customer');
    setSelectedItem(null);
    setOpenDialog(true);
  };

  const handleEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsEditingCustomer(true);
    setCustomerDialog(true);
  };

  const handleViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsEditingCustomer(false);
    setCustomerDialog(true);
  };

  const handleDeleteCustomer = (customerId: string) => {
    setCustomers(customers.filter(c => c.id !== customerId));
  };

  const handleOpenCustomerDetail = (customer: Customer) => {
    setSelectedCustomerForDetail(customer);
    setCustomerDetailModal(true);
  };

  const handleCloseCustomerDetail = () => {
    setCustomerDetailModal(false);
    setSelectedCustomerForDetail(null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over) return;

    const activeCustomer = customers.find(c => c.id === active.id);
    if (!activeCustomer) return;

    // Update customer status based on the stage they were dropped into
    const updatedCustomers = customers.map(customer => {
      if (customer.id === active.id) {
        let newStatus = customer.status;
        let newIsActive = customer.isActive;
        
        if (over.id === 'PROSPECTING') {
          newStatus = 'active';
          newIsActive = true;
        } else if (over.id === 'CLOSED_WON') {
          newIsActive = true;
        } else if (over.id === 'CLOSED_LOST') {
          newIsActive = false;
        }
        
        return {
          ...customer,
          status: newStatus,
          isActive: newIsActive
        };
      }
      return customer;
    });

    setCustomers(updatedCustomers);
  };

  const handleImportData = (file: File) => {
     Papa.parse(file, {
       header: true,
       complete: (results) => {
         const importedCustomers = results.data.map((row: any, index: number) => ({
           id: `imported-${Date.now()}-${index}`,
           name: row.name || row['Müşteri Adı'] || '',
           email: row.email || row['E-posta'] || '',
           phone: row.phone || row['Telefon'] || '',
           company: row.company || row['Şirket'] || '',
           value: parseFloat(row.value || row['Değer'] || '0'),
           isActive: row.isActive !== 'false' && row.isActive !== false,
           status: 'active' as 'active' | 'inactive' | 'prospect',
           createdAt: new Date().toISOString().split('T')[0]
         })).filter(customer => customer.name);
        
        setCustomers(prev => [...prev, ...importedCustomers]);
        setOpenImportDialog(false);
        setImportFile(null);
      },
      error: (error) => {
        console.error('CSV parsing error:', error);
      }
    });
  };

  const handleExportData = (format: 'csv' | 'json' | 'bitrix24' | 'salesforce') => {
    let data;
    let filename;
    
    switch (format) {
      case 'csv':
        const csvData = customers.map(customer => ({
          'Müşteri Adı': customer.name,
          'E-posta': customer.email,
          'Telefon': customer.phone || '',
          'Şirket': customer.company || '',
          'Değer': customer.value || 0,
          'Durum': customer.isActive ? 'Aktif' : 'Pasif'
        }));
        const csv = Papa.unparse(csvData);
        const csvBlob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        filename = `musteriler-${new Date().toISOString().split('T')[0]}.csv`;
        downloadFile(csvBlob, filename);
        break;
        
      case 'json':
        data = JSON.stringify(customers, null, 2);
        const jsonBlob = new Blob([data], { type: 'application/json' });
        filename = `musteriler-${new Date().toISOString().split('T')[0]}.json`;
        downloadFile(jsonBlob, filename);
        break;
        
      case 'bitrix24':
        const bitrixData = customers.map(customer => ({
          TITLE: customer.name,
          EMAIL: [{ VALUE: customer.email, VALUE_TYPE: 'WORK' }],
          PHONE: customer.phone ? [{ VALUE: customer.phone, VALUE_TYPE: 'WORK' }] : [],
          COMPANY_TITLE: customer.company || '',
          OPPORTUNITY: customer.value || 0,
          STAGE_ID: customer.isActive ? 'NEW' : 'LOSE'
        }));
        data = JSON.stringify({ contacts: bitrixData }, null, 2);
        const bitrixBlob = new Blob([data], { type: 'application/json' });
        filename = `bitrix24-export-${new Date().toISOString().split('T')[0]}.json`;
        downloadFile(bitrixBlob, filename);
        break;
        
      case 'salesforce':
        const salesforceData = customers.map(customer => ({
          FirstName: customer.name.split(' ')[0] || '',
          LastName: customer.name.split(' ').slice(1).join(' ') || customer.name,
          Email: customer.email,
          Phone: customer.phone || '',
          Company: customer.company || '',
          LeadSource: 'CRM Export',
          Status: customer.isActive ? 'Open - Not Contacted' : 'Closed - Not Converted'
        }));
        const salesforceCsv = Papa.unparse(salesforceData);
        const salesforceBlob = new Blob([salesforceCsv], { type: 'text/csv;charset=utf-8;' });
        filename = `salesforce-leads-${new Date().toISOString().split('T')[0]}.csv`;
        downloadFile(salesforceBlob, filename);
        break;
    }
    
    setExportMenuAnchor(null);
  };

  const downloadFile = (blob: Blob, filename: string) => {
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        CRM Yönetimi
      </Typography>
      
      <Tabs value={currentTab} onChange={handleTabChange} aria-label="CRM tabs">
        <Tab label="Müşteriler" {...a11yProps(0)} />
        <Tab label="Potansiyeller" {...a11yProps(1)} />
        <Tab label="Satışlar" {...a11yProps(2)} />
      </Tabs>

      {/* Customers Tab */}
      <TabPanel value={currentTab} index={0}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Typography variant="h6">Müşteri Listesi</Typography>
            <Box sx={{ display: 'flex' }}>
              <Button
                variant={viewMode === 'table' ? 'contained' : 'outlined'}
                size="small"
                startIcon={<TableIcon />}
                onClick={() => setViewMode('table')}
                sx={{ borderRadius: '4px 0 0 4px', borderRight: 0 }}
              >
                Tablo
              </Button>
              <Button
                variant={viewMode === 'kanban' ? 'contained' : 'outlined'}
                size="small"
                startIcon={<KanbanIcon />}
                onClick={() => setViewMode('kanban')}
                sx={{ borderRadius: '0 4px 4px 0' }}
              >
                Kanban
              </Button>
            </Box>
            <Button
              variant="outlined"
              startIcon={<UploadIcon />}
              onClick={(e) => setImportMenuAnchor(e.currentTarget)}
            >
              İçe Aktar
            </Button>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              onClick={(e) => setExportMenuAnchor(e.currentTarget)}
            >
              Dışa Aktar
            </Button>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleAddCustomer}
            >
              Yeni Müşteri
            </Button>
          </Box>
        </Box>
        
        {viewMode === 'table' ? (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Müşteri Adı</TableCell>
                  <TableCell>E-posta</TableCell>
                  <TableCell>Telefon</TableCell>
                  <TableCell>Sektör</TableCell>
                  <TableCell>Gelir</TableCell>
                  <TableCell>Durum</TableCell>
                  <TableCell>İşlemler</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {customers.map((customer) => (
                  <TableRow key={customer.id}>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                          <BusinessIcon />
                        </Avatar>
                        {customer.name}
                      </Box>
                    </TableCell>
                    <TableCell>{customer.email}</TableCell>
                    <TableCell>{customer.phone || '-'}</TableCell>
                    <TableCell>{customer.company || '-'}</TableCell>
                    <TableCell>
                      {customer.value ? formatCurrency(customer.value) : '-'}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={customer.isActive ? 'Aktif' : 'Pasif'}
                        color={customer.isActive ? 'success' : 'default'}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Tooltip title="Görüntüle">
                        <IconButton 
                          size="small"
                          onClick={() => handleOpenCustomerDetail(customer)}
                        >
                          <ViewIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Düzenle">
                        <IconButton 
                          size="small"
                          onClick={() => handleEditCustomer(customer)}
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Sil">
                        <IconButton 
                          size="small" 
                          color="error"
                          onClick={() => handleDeleteCustomer(customer.id)}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <Box sx={{ display: 'flex', gap: 2, overflowX: 'auto', pb: 2 }}>
              {SALES_STAGES.map((stage) => {
                const stageCustomers = customers.filter(customer => {
                  if (stage.id === 'PROSPECTING') return customer.status === 'active';
                  if (stage.id === 'CLOSED_WON') return customer.isActive;
                  if (stage.id === 'CLOSED_LOST') return !customer.isActive;
                  return false;
                });
                const totalValue = stageCustomers.reduce((sum, customer) => sum + (customer.value || 0), 0);
                
                return (
                  <DroppableStage
                    key={stage.id}
                    stage={stage}
                    customers={stageCustomers}
                    totalValue={totalValue}
                    onAddCustomer={handleAddCustomer}
                    onView={handleOpenCustomerDetail}
                    onEdit={handleEditCustomer}
                    onDelete={handleDeleteCustomer}
                    formatCurrency={formatCurrency}
                  />
                );
              })}
            </Box>
          </DndContext>
        )}
      </TabPanel>

      {/* Customer Detail Modal */}
      <Dialog 
        open={customerDetailModal} 
        onClose={handleCloseCustomerDetail} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>
          Müşteri Detayları
        </DialogTitle>
        <DialogContent>
          {selectedCustomerForDetail && (
            <Box sx={{ pt: 2 }}>
              <Typography variant="h6" gutterBottom>
                {selectedCustomerForDetail.name}
              </Typography>
              <Typography variant="body1" gutterBottom>
                <strong>E-posta:</strong> {selectedCustomerForDetail.email}
              </Typography>
              {selectedCustomerForDetail.phone && (
                <Typography variant="body1" gutterBottom>
                  <strong>Telefon:</strong> {selectedCustomerForDetail.phone}
                </Typography>
              )}
              {selectedCustomerForDetail.company && (
                <Typography variant="body1" gutterBottom>
                  <strong>Şirket:</strong> {selectedCustomerForDetail.company}
                </Typography>
              )}
              {selectedCustomerForDetail.value && (
                <Typography variant="body1" gutterBottom>
                  <strong>Değer:</strong> {formatCurrency(selectedCustomerForDetail.value)}
                </Typography>
              )}
              <Typography variant="body1" gutterBottom>
                <strong>Durum:</strong> 
                <Chip
                  label={selectedCustomerForDetail.isActive ? 'Aktif' : 'Pasif'}
                  color={selectedCustomerForDetail.isActive ? 'success' : 'default'}
                  size="small"
                  sx={{ ml: 1 }}
                />
              </Typography>
              
              <Divider sx={{ my: 2 }} />
              
              <Typography variant="h6" gutterBottom>
                Notlar
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="Müşteri hakkında notlarınızı buraya yazabilirsiniz..."
                variant="outlined"
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseCustomerDetail}>Kapat</Button>
        </DialogActions>
      </Dialog>

      {/* Customer Dialog */}
      {customerDialog && (
        <CustomerDetail
          open={customerDialog}
          customer={selectedCustomer}
          isEditing={isEditingCustomer}
          onClose={() => {
            setCustomerDialog(false);
            setSelectedCustomer(null);
            setIsEditingCustomer(false);
          }}
          onSave={(customer) => {
            if (isEditingCustomer) {
              setCustomers(customers.map(c => c.id === customer.id ? customer : c));
            } else {
              setCustomers([...customers, { ...customer, id: Date.now().toString() }]);
            }
            setCustomerDialog(false);
            setSelectedCustomer(null);
            setIsEditingCustomer(false);
          }}
        />
      )}

      {/* Import/Export Menus */}
      <Menu
        anchorEl={importMenuAnchor}
        open={Boolean(importMenuAnchor)}
        onClose={() => setImportMenuAnchor(null)}
      >
        <MenuItem onClick={() => {
          setImportMenuAnchor(null);
          setOpenImportDialog(true);
        }}>
          <ListItemIcon>
            <CloudUploadIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>CSV Dosyası</ListItemText>
        </MenuItem>
      </Menu>

      <Menu
        anchorEl={exportMenuAnchor}
        open={Boolean(exportMenuAnchor)}
        onClose={() => setExportMenuAnchor(null)}
      >
        <MenuItem onClick={() => handleExportData('csv')}>
          <ListItemIcon>
            <GetAppIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>CSV Formatında</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleExportData('json')}>
          <ListItemIcon>
            <GetAppIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>JSON Formatında</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleExportData('bitrix24')}>
          <ListItemIcon>
            <GetAppIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Bitrix24 Formatında</ListItemText>
        </MenuItem>
        <MenuItem onClick={() => handleExportData('salesforce')}>
          <ListItemIcon>
            <GetAppIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Salesforce Formatında</ListItemText>
        </MenuItem>
      </Menu>

      {/* Import Dialog */}
      <Dialog open={openImportDialog} onClose={() => setOpenImportDialog(false)}>
        <DialogTitle>CSV Dosyası İçe Aktar</DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <input
              type="file"
              accept=".csv"
              onChange={(e) => setImportFile(e.target.files?.[0] || null)}
              style={{ marginBottom: 16 }}
            />
            <Typography variant="body2" color="text.secondary">
              CSV dosyanız şu sütunları içermelidir: name, email, phone, company, value
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenImportDialog(false)}>İptal</Button>
          <Button 
            variant="contained" 
            onClick={() => importFile && handleImportData(importFile)}
            disabled={!importFile}
          >
            İçe Aktar
          </Button>
        </DialogActions>
      </Dialog>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Yeni Müşteri Ekle
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            {/* Dialog content will be here */}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>İptal</Button>
          <Button variant="contained" onClick={() => setOpenDialog(false)}>
            Ekle
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CRMManagement;