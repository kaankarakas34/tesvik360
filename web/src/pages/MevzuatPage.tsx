import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  InputAdornment,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Divider,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Article as ArticleIcon,
  Gavel as GavelIcon,
  Business as BusinessIcon,
  AccountBalance as AccountBalanceIcon,
  Description as DescriptionIcon,
  Bookmark as BookmarkIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface MevzuatItem {
  id: string;
  title: string;
  category: string;
  description: string;
  tags: string[];
  date: string;
  type: 'kanun' | 'yönetmelik' | 'tebliğ' | 'genelge';
}

const MevzuatPage: React.FC = () => {
  const navigate = useNavigate();

  // Modal handlers
  const handleOpenModal = (item: MevzuatItem) => {
    setSelectedItem(item);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedItem(null);
  };
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedType, setSelectedType] = useState('all');
  const [mevzuatData, setMevzuatData] = useState<MevzuatItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MevzuatItem | null>(null);
  const [filteredItems, setFilteredItems] = useState<MevzuatItem[]>([]);

  // Mock data - gerçek uygulamada API'den gelecek
  const mockMevzuatData: MevzuatItem[] = useMemo(() => [
    {
      id: '1',
      title: 'Yatırım Teşvik Sistemi Hakkında Karar',
      category: 'Yatırım Teşvikleri',
      description: 'Yatırım teşvik sistemi kapsamında sağlanan destekler ve başvuru koşulları hakkında detaylı bilgiler.',
      tags: ['yatırım', 'teşvik', 'destek', 'başvuru'],
      date: '2024-01-15',
      type: 'kanun'
    },
    {
      id: '2',
      title: 'KOBİ Destekleri Yönetmeliği',
      category: 'KOBİ Destekleri',
      description: 'Küçük ve orta büyüklükteki işletmelere sağlanan mali destekler ve teşvikler.',
      tags: ['kobi', 'destek', 'mali', 'işletme'],
      date: '2024-01-10',
      type: 'yönetmelik'
    },
    {
      id: '3',
      title: 'Ar-Ge Teşvikleri Tebliği',
      category: 'Ar-Ge Destekleri',
      description: 'Araştırma ve geliştirme faaliyetlerine yönelik vergi indirimleri ve destekler.',
      tags: ['arge', 'araştırma', 'geliştirme', 'vergi'],
      date: '2024-01-08',
      type: 'tebliğ'
    },
    {
      id: '4',
      title: 'İhracat Teşvik Genelgesi',
      category: 'İhracat Destekleri',
      description: 'İhracat yapan firmalara sağlanan teşvikler ve başvuru prosedürleri.',
      tags: ['ihracat', 'teşvik', 'firma', 'prosedür'],
      date: '2024-01-05',
      type: 'genelge'
    },
    {
      id: '5',
      title: 'Teknoloji Geliştirme Bölgeleri Kanunu',
      category: 'Teknoloji Destekleri',
      description: 'Teknoloji geliştirme bölgelerinde faaliyet gösteren firmalara sağlanan avantajlar.',
      tags: ['teknoloji', 'bölge', 'avantaj', 'firma'],
      date: '2024-01-03',
      type: 'kanun'
    },
    {
      id: '6',
      title: 'Çevre Dostu Yatırımlar Yönetmeliği',
      category: 'Çevre Destekleri',
      description: 'Çevre dostu teknolojilere yatırım yapan firmalara sağlanan özel teşvikler.',
      tags: ['çevre', 'teknoloji', 'yatırım', 'teşvik'],
      date: '2024-01-01',
      type: 'yönetmelik'
    }
  ], []);

  const categories = [
    'Yatırım Teşvikleri',
    'KOBİ Destekleri',
    'Ar-Ge Destekleri',
    'İhracat Destekleri',
    'Teknoloji Destekleri',
    'Çevre Destekleri'
  ];

  const types = [
    { value: 'kanun', label: 'Kanun' },
    { value: 'yönetmelik', label: 'Yönetmelik' },
    { value: 'tebliğ', label: 'Tebliğ' },
    { value: 'genelge', label: 'Genelge' }
  ];

  useEffect(() => {
    // Randomize the order of items
    const shuffled = [...mockMevzuatData].sort(() => Math.random() - 0.5);
    setMevzuatData(shuffled);
    setFilteredItems(shuffled);
  }, [mockMevzuatData]);

  useEffect(() => {
    let filtered = mevzuatData;

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter((item: MevzuatItem) =>
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Category filter
    if (selectedCategory !== 'all') {
      filtered = filtered.filter((item: MevzuatItem) => item.category === selectedCategory);
    }

    // Type filter
    if (selectedType !== 'all') {
      filtered = filtered.filter((item: MevzuatItem) => item.type === selectedType);
    }

    setFilteredItems(filtered);
  }, [searchTerm, selectedCategory, selectedType, mevzuatData]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'kanun':
        return <GavelIcon />;
      case 'yönetmelik':
        return <AccountBalanceIcon />;
      case 'tebliğ':
        return <DescriptionIcon />;
      case 'genelge':
        return <ArticleIcon />;
      default:
        return <ArticleIcon />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'kanun':
        return 'error';
      case 'yönetmelik':
        return 'primary';
      case 'tebliğ':
        return 'warning';
      case 'genelge':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" component="h1" gutterBottom sx={{ color: '#d32f2f', fontWeight: 'bold' }}>
          Mevzuat Dokümantasyonu
        </Typography>
        <Typography variant="h6" color="text.secondary">
          Teşvik ve desteklerle ilgili güncel mevzuat bilgilerine buradan ulaşabilirsiniz.
        </Typography>
      </Box>

      {/* Search and Filters */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 3, alignItems: 'center' }}>
          {/* Search */}
          <Box sx={{ width: { xs: '100%', md: '50%' } }}>
            <TextField
              fullWidth
              placeholder="Mevzuat ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon color="action" />
                  </InputAdornment>
                ),
              }}
              variant="outlined"
            />
          </Box>

          {/* Category Filter */}
          <Box sx={{ width: { xs: '100%', md: '25%' } }}>
            <FormControl fullWidth>
              <InputLabel>Kategori</InputLabel>
              <Select
                value={selectedCategory}
                label="Kategori"
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                <MenuItem value="all">Tümü</MenuItem>
                {categories.map((category) => (
                  <MenuItem key={category} value={category}>
                    {category}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Type Filter */}
          <Box sx={{ width: { xs: '100%', md: '25%' } }}>
            <FormControl fullWidth>
              <InputLabel>Mevzuat Türü</InputLabel>
              <Select
                value={selectedType}
                label="Mevzuat Türü"
                onChange={(e) => setSelectedType(e.target.value)}
              >
                <MenuItem value="all">Tümü</MenuItem>
                {types.map((type) => (
                  <MenuItem key={type.value} value={type.value}>
                    {type.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Box>
      </Paper>

      {/* Results Count */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="body1" color="text.secondary">
          {filteredItems.length} mevzuat bulundu
        </Typography>
      </Box>

      {/* Mevzuat Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: 'repeat(2, 1fr)',
            lg: 'repeat(3, 1fr)'
          },
          gap: 3
        }}
      >
        {filteredItems.map((item) => (
          <Box key={item.id}>
            <Card 
              sx={{ 
                height: '100%', 
                display: 'flex', 
                flexDirection: 'column',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: 4
                }
              }}
            >
              <CardContent sx={{ flexGrow: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  {getTypeIcon(item.type)}
                  <Typography variant="h6" component="h3" sx={{ ml: 1, flexGrow: 1 }}>
                    {item.title}
                  </Typography>
                  <IconButton size="small">
                    <BookmarkIcon />
                  </IconButton>
                </Box>
                
                <Chip 
                  label={item.type.toUpperCase()} 
                  size="small" 
                  color={getTypeColor(item.type) as any}
                  sx={{ mb: 2 }}
                />
                
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {item.description}
                </Typography>
                
                <Typography variant="caption" color="text.secondary" sx={{ mb: 2, display: 'block' }}>
                  Kategori: {item.category}
                </Typography>
                
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 2 }}>
                  {item.tags.map((tag) => (
                    <Chip key={tag} label={tag} size="small" variant="outlined" />
                  ))}
                </Box>
                
                <Typography variant="caption" color="text.secondary">
                  Tarih: {new Date(item.date).toLocaleDateString('tr-TR')}
                </Typography>
              </CardContent>
              
              <Divider />
              
              <CardActions>
                <Button 
                  size="small" 
                  color="primary" 
                  startIcon={<ArticleIcon />}
                  onClick={() => handleOpenModal(item)}
                >
                  Detayları Görüntüle
                </Button>
                <Button size="small" color="secondary">
                  İndir
                </Button>
              </CardActions>
            </Card>
          </Box>
        ))}
      </Box>

      {/* No Results */}
      {filteredItems.length === 0 && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <BusinessIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary" gutterBottom>
            Aradığınız kriterlere uygun mevzuat bulunamadı
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Farklı arama terimleri veya filtreler deneyebilirsiniz.
          </Typography>
        </Box>
      )}

      {/* Mevzuat Detail Modal */}
      <Dialog 
        open={modalOpen} 
        onClose={handleCloseModal}
        maxWidth="md"
        fullWidth
      >
        {selectedItem && (
          <>
            <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {getTypeIcon(selectedItem.type)}
              <Typography variant="h6" component="span">
                {selectedItem.title}
              </Typography>
            </DialogTitle>
            
            <DialogContent>
              <Box sx={{ mb: 3 }}>
                <Chip 
                  label={selectedItem.type.toUpperCase()} 
                  size="small" 
                  color={getTypeColor(selectedItem.type) as any}
                  sx={{ mb: 2 }}
                />
                
                <Typography variant="body1" sx={{ mb: 3 }}>
                  {selectedItem.description}
                </Typography>
                
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
                  Kategori: {selectedItem.category}
                </Typography>
                
                <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>
                  Tarih: {new Date(selectedItem.date).toLocaleDateString('tr-TR')}
                </Typography>
                
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mb: 3 }}>
                  {selectedItem.tags.map((tag) => (
                    <Chip key={tag} label={tag} size="small" variant="outlined" />
                  ))}
                </Box>
                
                <Paper sx={{ p: 3, bgcolor: 'grey.50' }}>
                  <Typography variant="h6" sx={{ mb: 2 }}>
                    Mevzuat İçeriği
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Bu mevzuat hakkında detaylı bilgi ve tam metin içeriği burada görüntülenecektir. 
                    Mevzuatın tüm maddeleri, değişiklik geçmişi ve ilgili düzenlemeler bu bölümde yer alacaktır.
                  </Typography>
                </Paper>
              </Box>
            </DialogContent>
            
            <DialogActions>
              <Button onClick={handleCloseModal} color="secondary">
                Kapat
              </Button>
              <Button variant="contained" color="primary" startIcon={<ArticleIcon />}>
                PDF İndir
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Container>
  );
};

export default MevzuatPage;