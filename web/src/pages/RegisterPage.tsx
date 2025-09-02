import React, { useState } from 'react';
import {
  Box,
  Container,
  TextField,
  Button,
  Typography,
  Alert,
  InputAdornment,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Divider,
  Card,
  CardContent,
  Stepper,
  Step,
  StepLabel,
} from '@mui/material';
import {
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  Person,
  Business,
  Phone,
  LocationOn,
  PersonAdd,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface RegisterFormData {
  email: string;
  password: string;
  confirmPassword: string;
  firstName: string;
  lastName: string;
  phone: string;
  userType: 'COMPANY' | 'CONSULTANT' | '';
  // Company specific fields
  companyName?: string;
  companyAddress?: string;
  taxNumber?: string;
  // Consultant specific fields
  expertise?: string;
  experience?: string;
}

const steps = ['Hesap Bilgileri', 'Kişisel Bilgiler', 'Detay Bilgileri'];

const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState<RegisterFormData>({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phone: '',
    userType: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError('');
  };

  const handleSelectChange = (field: string, value: any) => {
    setFormData({
      ...formData,
      [field]: value,
    });
    setError('');
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 0:
        if (!formData.email || !formData.password || !formData.confirmPassword) {
          setError('Lütfen tüm alanları doldurun.');
          return false;
        }
        if (formData.password !== formData.confirmPassword) {
          setError('Şifreler eşleşmiyor.');
          return false;
        }
        if (formData.password.length < 6) {
          setError('Şifre en az 6 karakter olmalıdır.');
          return false;
        }
        break;
      case 1:
        if (!formData.firstName || !formData.lastName || !formData.phone || !formData.userType) {
          setError('Lütfen tüm alanları doldurun.');
          return false;
        }
        break;
      case 2:
        if (formData.userType === 'COMPANY') {
          if (!formData.companyName || !formData.companyAddress || !formData.taxNumber) {
            setError('Lütfen tüm şirket bilgilerini doldurun.');
            return false;
          }
        } else if (formData.userType === 'CONSULTANT') {
          if (!formData.expertise || !formData.experience) {
            setError('Lütfen tüm danışman bilgilerini doldurun.');
            return false;
          }
        }
        break;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep((prevActiveStep) => prevActiveStep + 1);
      setError('');
    }
  };

  const handleBack = () => {
    setActiveStep((prevActiveStep) => prevActiveStep - 1);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(2)) return;

    setLoading(true);
    setError('');

    try {
      const endpoint = formData.userType === 'COMPANY' 
        ? 'http://localhost:3002/api/v1/companies/register'
        : 'http://localhost:3002/api/v1/consultants/register';

      const requestData = {
        email: formData.email,
        password: formData.password,
        firstName: formData.firstName,
        lastName: formData.lastName,
        phone: formData.phone,
        ...(formData.userType === 'COMPANY' ? {
          companyName: formData.companyName,
          address: formData.companyAddress,
          taxNumber: formData.taxNumber,
        } : {
          expertise: formData.expertise,
          experience: parseInt(formData.experience || '0'),
        })
      };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (response.ok) {
        // Registration successful, redirect to login
        navigate('/login', { 
          state: { 
            message: 'Kayıt başarılı! Şimdi giriş yapabilirsiniz.' 
          } 
        });
      } else {
        setError(data.message || 'Kayıt başarısız');
      }
    } catch (err) {
      setError('Bağlantı hatası. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <>
            <TextField
              fullWidth
              label="E-posta"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Email color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="Şifre"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={handleChange}
              required
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="Şifre Tekrar"
              name="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Lock color="action" />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      edge="end"
                    >
                      {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
          </>
        );
      case 1:
        return (
          <>
            <TextField
              fullWidth
              label="Ad"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              required
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="Soyad"
              name="lastName"
              value={formData.lastName}
              onChange={handleChange}
              required
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Person color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <TextField
              fullWidth
              label="Telefon"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Phone color="action" />
                  </InputAdornment>
                ),
              }}
            />

            <FormControl fullWidth sx={{ mb: 3 }}>
              <InputLabel>Hesap Türü</InputLabel>
              <Select
                value={formData.userType}
                label="Hesap Türü"
                onChange={(e) => handleSelectChange('userType', e.target.value)}
                required
              >
                <MenuItem value="COMPANY">
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Business sx={{ mr: 1 }} />
                    Şirket
                  </Box>
                </MenuItem>
                <MenuItem value="CONSULTANT">
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <Person sx={{ mr: 1 }} />
                    Danışman
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>
          </>
        );
      case 2:
        if (formData.userType === 'COMPANY') {
          return (
            <>
              <TextField
                fullWidth
                label="Şirket Adı"
                name="companyName"
                value={formData.companyName || ''}
                onChange={handleChange}
                required
                sx={{ mb: 3 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Business color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                label="Şirket Adresi"
                name="companyAddress"
                value={formData.companyAddress || ''}
                onChange={handleChange}
                required
                multiline
                rows={3}
                sx={{ mb: 3 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LocationOn color="action" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                label="Vergi Numarası"
                name="taxNumber"
                value={formData.taxNumber || ''}
                onChange={handleChange}
                required
                sx={{ mb: 3 }}
              />
            </>
          );
        } else if (formData.userType === 'CONSULTANT') {
          return (
            <>
              <TextField
                fullWidth
                label="Uzmanlık Alanı"
                name="expertise"
                value={formData.expertise || ''}
                onChange={handleChange}
                required
                sx={{ mb: 3 }}
              />

              <TextField
                fullWidth
                label="Deneyim (Yıl)"
                name="experience"
                type="number"
                value={formData.experience || ''}
                onChange={handleChange}
                required
                sx={{ mb: 3 }}
              />
            </>
          );
        }
        return null;
      default:
        return null;
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #d32f2f 0%, #f44336 100%)',
        display: 'flex',
        alignItems: 'center',
        py: 4,
      }}
    >
      <Container maxWidth="md">
        <Card
          elevation={10}
          sx={{
            borderRadius: 4,
            overflow: 'hidden',
            backdropFilter: 'blur(10px)',
          }}
        >
          {/* Header */}
          <Box
            sx={{
              background: 'linear-gradient(135deg, #d32f2f 0%, #f44336 100%)',
              color: 'white',
              p: 4,
              textAlign: 'center',
            }}
          >
            <Business sx={{ fontSize: 48, mb: 2 }} />
            <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
              Teşvik360
            </Typography>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              Yeni hesap oluşturun
            </Typography>
          </Box>

          {/* Stepper */}
          <Box sx={{ p: 4, pb: 2 }}>
            <Stepper activeStep={activeStep} alternativeLabel>
              {steps.map((label) => (
                <Step key={label}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>
          </Box>

          {/* Form */}
          <CardContent sx={{ p: 4, pt: 2 }}>
            {error && (
              <Alert severity="error" sx={{ mb: 3 }}>
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit}>
              {renderStepContent(activeStep)}

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
                <Button
                  disabled={activeStep === 0}
                  onClick={handleBack}
                  variant="outlined"
                >
                  Geri
                </Button>
                
                {activeStep === steps.length - 1 ? (
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={loading}
                    sx={{
                      px: 4,
                      py: 1.5,
                      fontSize: '1.1rem',
                      fontWeight: 600,
                    }}
                  >
                    {loading ? 'Kayıt yapılıyor...' : (
                      <>
                        <PersonAdd sx={{ mr: 1 }} />
                        Kayıt Ol
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    onClick={handleNext}
                    variant="contained"
                    sx={{
                      px: 4,
                      py: 1.5,
                    }}
                  >
                    İleri
                  </Button>
                )}
              </Box>
            </form>

            <Divider sx={{ my: 3 }}>
              <Typography variant="body2" color="text.secondary">
                veya
              </Typography>
            </Divider>

            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                Zaten hesabınız var mı?
              </Typography>
              <Button
                variant="outlined"
                onClick={() => navigate('/login')}
                sx={{
                  fontWeight: 600,
                }}
              >
                Giriş Yap
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default RegisterPage;