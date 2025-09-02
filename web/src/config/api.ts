// API Configuration - Merkezi API yönetimi

// Base URL konfigürasyonu
export const API_CONFIG = {
  BASE_URL: process.env.REACT_APP_API_URL || 'http://192.168.1.155:3002',
  API_VERSION: '/api/v1',
  TIMEOUT: 10000,
} as const;

// Tam API Base URL
export const API_BASE_URL = `${API_CONFIG.BASE_URL}${API_CONFIG.API_VERSION}`;

// Socket.IO URL
export const SOCKET_URL = API_CONFIG.BASE_URL;

// API Endpoints - Merkezi endpoint yönetimi
export const API_ENDPOINTS = {
  // Authentication endpoints
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER_COMPANY: '/auth/register/company',
    REGISTER_CONSULTANT: '/auth/register/consultant',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
    VERIFY_EMAIL: '/auth/verify-email'
  },

  // Admin endpoints
  ADMIN: {
    PENDING_COMPANIES: '/admin/pending-companies',
    APPROVE_COMPANY: '/admin/approve-company',
    REJECT_COMPANY: '/admin/reject-company',
    PENDING_CONSULTANTS: '/admin/pending-consultants',
    APPROVE_CONSULTANT: '/admin/approve-consultant',
    REJECT_CONSULTANT: '/admin/reject-consultant',
    USERS: '/admin/users',
    USER_STATUS: '/admin/user/:id/status',
    APPLICATIONS: '/admin/applications',
    APPLICATION_STATUS: '/admin/applications/:id/status'
  },

  // Company endpoints
  COMPANY: {
    DASHBOARD: '/company/dashboard',
    INCENTIVE_TYPES: '/company/incentive-types',
    CHECKUP: '/company/checkup',
    CHECKUP_HISTORY: '/company/checkup-history',
    APPLICATIONS: '/company/applications',
    QUESTIONS: '/company/questions',
    CREDITS: '/company/credits',
    PROFILE: '/company/profile'
  },

  // Consultant endpoints
  CONSULTANT: {
    DASHBOARD: '/consultant/dashboard',
    APPLICATIONS: '/consultant/applications',
    QUESTIONS: '/consultant/questions',
    EARNINGS: '/consultant/earnings',
    PROFILE: '/consultant/profile'
  },

  // Chat endpoints
  CHAT: {
    ROOMS: '/chat/rooms',
    MESSAGES: '/chat/:chatId/messages',
    MARK_READ: '/chat/:chatId/read'
  },

  // Document endpoints
  DOCUMENTS: {
    UPLOAD: '/documents/upload',
    DOWNLOAD: '/documents/:id/download',
    APPROVE: '/documents/:id/approve',
    REJECT: '/documents/:id/reject'
  },

  // Payment endpoints
  PAYMENTS: {
    CREATE_INTENT: '/payments/create-intent',
    CONFIRM: '/payments/confirm',
    HISTORY: '/payments/history',
    INVOICES: '/payments/invoices'
  },

  // User endpoints
  USER: {
    PROFILE: '/user/profile',
    UPDATE_PROFILE: '/user/profile',
    CHANGE_PASSWORD: '/user/change-password',
    NOTIFICATIONS: '/user/notifications'
  }
} as const;

// Endpoint helper functions
export const buildEndpoint = (endpoint: string, params?: Record<string, string | number>): string => {
  let url = endpoint;
  
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url = url.replace(`:${key}`, String(value));
    });
  }
  
  return url;
};

// Full URL builder
export const buildFullUrl = (endpoint: string, params?: Record<string, string | number>): string => {
  const builtEndpoint = buildEndpoint(endpoint, params);
  return `${API_BASE_URL}${builtEndpoint}`;
};

// Query string builder
export const buildQueryString = (params: Record<string, any>): string => {
  const searchParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });
  
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
};

// Environment helpers
export const isDevelopment = process.env.NODE_ENV === 'development';
export const isProduction = process.env.NODE_ENV === 'production';

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// HTTP Status codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500
} as const;

// Request timeout configurations
export const TIMEOUT_CONFIG = {
  DEFAULT: 10000, // 10 seconds
  UPLOAD: 30000,  // 30 seconds for file uploads
  DOWNLOAD: 60000 // 60 seconds for downloads
} as const;

export default {
  API_CONFIG,
  API_BASE_URL,
  SOCKET_URL,
  API_ENDPOINTS,
  buildEndpoint,
  buildFullUrl,
  buildQueryString,
  HTTP_STATUS,
  TIMEOUT_CONFIG
};