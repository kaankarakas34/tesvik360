import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CircularProgress, Box } from '@mui/material';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'ADMIN' | 'COMPANY' | 'CONSULTANT';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
  const { user, isAuthenticated, isLoading } = useAuth();

  // Loading durumunda spinner göster
  if (isLoading) {
    return (
      <Box 
        display="flex" 
        justifyContent="center" 
        alignItems="center" 
        minHeight="50vh"
      >
        <CircularProgress />
      </Box>
    );
  }

  // Kullanıcı giriş yapmamışsa login sayfasına yönlendir
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Belirli bir rol gerekiyorsa kontrol et
  if (requiredRole && user.role !== requiredRole) {
    // Kullanıcının rolüne göre uygun dashboard'a yönlendir
    switch (user.role) {
      case 'ADMIN':
        return <Navigate to="/admin-dashboard" replace />;
      case 'COMPANY':
        return <Navigate to="/company-dashboard" replace />;
      case 'CONSULTANT':
        return <Navigate to="/consultant-dashboard" replace />;
      default:
        return <Navigate to="/" replace />;
    }
  }

  return <>{children}</>;
};

export default ProtectedRoute;