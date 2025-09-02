import axios from 'axios';
import { API_BASE_URL, TIMEOUT_CONFIG } from '../config/api';

// Axios instance oluştur
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: TIMEOUT_CONFIG.DEFAULT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - token'ı otomatik ekle
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Token yenileme fonksiyonu
const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) {
      return null;
    }

    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });

    if (response.ok) {
      const data = await response.json();
      const newAccessToken = data.data.accessToken;
      localStorage.setItem('token', newAccessToken);
      return newAccessToken;
    }
    
    return null;
  } catch (error) {
    console.error('Token yenileme hatası:', error);
    return null;
  }
};

// Response interceptor - hata yönetimi ve otomatik token yenileme
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    
    // 401 Unauthorized - token süresi dolmuş
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const newToken = await refreshAccessToken();
      
      if (newToken) {
        // Yeni token ile isteği tekrar dene
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return apiClient(originalRequest);
      } else {
        // Refresh token da geçersiz, kullanıcıyı login sayfasına yönlendir
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    
    // 403 Forbidden - yetkisiz erişim
    if (error.response?.status === 403) {
      console.error('Yetkisiz erişim:', error.response.data);
    }
    
    // 500 Server Error
    if (error.response?.status >= 500) {
      console.error('Sunucu hatası:', error.response.data);
    }
    
    return Promise.reject(error);
  }
);

export default apiClient;