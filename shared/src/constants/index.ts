// API Constants
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER_COMPANY: '/api/auth/register/company',
    REGISTER_CONSULTANT: '/api/auth/register/consultant',
    REFRESH: '/api/auth/refresh',
    LOGOUT: '/api/auth/logout',
    FORGOT_PASSWORD: '/api/auth/forgot-password',
    RESET_PASSWORD: '/api/auth/reset-password',
    VERIFY_EMAIL: '/api/auth/verify-email'
  },
  ADMIN: {
    PENDING_COMPANIES: '/api/admin/pending-companies',
    APPROVE_COMPANY: '/api/admin/approve-company',
    REJECT_COMPANY: '/api/admin/reject-company',
    PENDING_CONSULTANTS: '/api/admin/pending-consultants',
    APPROVE_CONSULTANT: '/api/admin/approve-consultant',
    REJECT_CONSULTANT: '/api/admin/reject-consultant',
    USERS: '/api/admin/users',
    USER_STATUS: '/api/admin/user/:id/status'
  },
  COMPANY: {
    DASHBOARD: '/api/company/dashboard',
    INCENTIVE_TYPES: '/api/company/incentive-types',
    CHECKUP: '/api/company/checkup',
    CHECKUP_HISTORY: '/api/company/checkup-history',
    APPLICATIONS: '/api/company/applications',
    QUESTIONS: '/api/company/questions',
    CREDITS: '/api/company/credits'
  },
  CONSULTANT: {
    DASHBOARD: '/api/consultant/dashboard',
    APPLICATIONS: '/api/consultant/applications',
    QUESTIONS: '/api/consultant/questions',
    EARNINGS: '/api/consultant/earnings'
  },
  CHAT: {
    ROOMS: '/api/chat/rooms',
    MESSAGES: '/api/chat/rooms/:id/messages'
  },
  DOCUMENTS: {
    UPLOAD: '/api/documents/upload',
    DOWNLOAD: '/api/documents/:id/download',
    APPROVE: '/api/documents/:id/approve',
    REJECT: '/api/documents/:id/reject'
  },
  PAYMENTS: {
    CREATE_INTENT: '/api/payments/create-intent',
    CONFIRM: '/api/payments/confirm',
    HISTORY: '/api/payments/history',
    INVOICES: '/api/payments/invoices'
  }
} as const;

// Credit System Constants
export const CREDIT_COSTS = {
  CHECKUP: 1,
  EXTRA_CONSULTANT_SUPPORT: 2,
  PREMIUM_REPORT: 1,
  PRIORITY_SUPPORT: 3
} as const;

export const CREDIT_PRICES = {
  SINGLE_CREDIT: 100, // TRY
  CREDIT_PACK_5: 450, // TRY (10% discount)
  CREDIT_PACK_10: 850, // TRY (15% discount)
  CREDIT_PACK_25: 2000 // TRY (20% discount)
} as const;

export const MONTHLY_FREE_CREDITS = 3;

// File Upload Constants
export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: {
    DOCUMENTS: ['pdf', 'doc', 'docx', 'xls', 'xlsx'],
    IMAGES: ['jpg', 'jpeg', 'png', 'gif'],
    ALL: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'jpeg', 'png', 'gif']
  },
  MIME_TYPES: {
    'pdf': 'application/pdf',
    'doc': 'application/msword',
    'docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'xls': 'application/vnd.ms-excel',
    'xlsx': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'jpg': 'image/jpeg',
    'jpeg': 'image/jpeg',
    'png': 'image/png',
    'gif': 'image/gif'
  }
} as const;

// Pagination Constants
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100
} as const;

// Validation Constants
export const VALIDATION = {
  PASSWORD: {
    MIN_LENGTH: 8,
    MAX_LENGTH: 128,
    REQUIRE_UPPERCASE: true,
    REQUIRE_LOWERCASE: true,
    REQUIRE_NUMBERS: true,
    REQUIRE_SPECIAL_CHARS: false
  },
  COMPANY_NAME: {
    MIN_LENGTH: 2,
    MAX_LENGTH: 100
  },
  TAX_NUMBER: {
    LENGTH: 10
  },
  PHONE: {
    MIN_LENGTH: 10,
    MAX_LENGTH: 15
  },
  EXPERIENCE: {
    MIN_YEARS: 0,
    MAX_YEARS: 50
  }
} as const;

// Incentive Types
export const INCENTIVE_CATEGORIES = {
  EMPLOYMENT: 'İstihdam Teşvikleri',
  INVESTMENT: 'Yatırım Teşvikleri',
  RND: 'Ar-Ge Teşvikleri',
  EXPORT: 'İhracat Teşvikleri',
  ENERGY: 'Enerji Teşvikleri',
  REGIONAL: 'Bölgesel Teşvikler',
  SECTORAL: 'Sektörel Teşvikler'
} as const;

// Consultant Specializations
export const CONSULTANT_SPECIALIZATIONS = [
  'İstihdam Teşvikleri',
  'Yatırım Teşvikleri',
  'Ar-Ge ve İnovasyon',
  'İhracat Destekleri',
  'Enerji Verimliliği',
  'Bölgesel Kalkınma',
  'KOBİ Destekleri',
  'Dijital Dönüşüm',
  'Çevre ve Sürdürülebilirlik',
  'Turizm Teşvikleri'
] as const;

// Company Sectors
export const COMPANY_SECTORS = [
  'Bilişim ve Teknoloji',
  'İmalat Sanayi',
  'Gıda ve İçecek',
  'Tekstil ve Konfeksiyon',
  'Otomotiv',
  'İnşaat ve Gayrimenkul',
  'Enerji',
  'Sağlık',
  'Eğitim',
  'Turizm ve Otelcilik',
  'Lojistik ve Taşımacılık',
  'Finans ve Bankacılık',
  'Perakende ve Ticaret',
  'Tarım ve Hayvancılık',
  'Madencilik',
  'Diğer'
] as const;

// Employee Count Ranges
export const EMPLOYEE_COUNT_RANGES = [
  { value: '1-9', label: '1-9 çalışan (Mikro İşletme)' },
  { value: '10-49', label: '10-49 çalışan (Küçük İşletme)' },
  { value: '50-249', label: '50-249 çalışan (Orta Büyüklükteki İşletme)' },
  { value: '250+', label: '250+ çalışan (Büyük İşletme)' }
] as const;

// Application Status Colors
export const STATUS_COLORS = {
  DRAFT: '#6B7280', // Gray
  REVIEW: '#F59E0B', // Amber
  APPROVED: '#10B981', // Emerald
  REJECTED: '#DC2626', // Red
  COMPLETED: '#3B82F6' // Blue
} as const;

// Socket Events
export const SOCKET_EVENTS = {
  CONNECTION: 'connection',
  DISCONNECT: 'disconnect',
  JOIN_ROOM: 'join-room',
  LEAVE_ROOM: 'leave-room',
  SEND_MESSAGE: 'send-message',
  MESSAGE_RECEIVED: 'message-received',
  USER_TYPING: 'user-typing',
  USER_STOPPED_TYPING: 'user-stopped-typing',
  USER_ONLINE: 'user-online',
  USER_OFFLINE: 'user-offline',
  NOTIFICATION: 'notification'
} as const;

// Email Templates
export const EMAIL_TEMPLATES = {
  WELCOME_COMPANY: 'welcome-company',
  WELCOME_CONSULTANT: 'welcome-consultant',
  ACCOUNT_APPROVED: 'account-approved',
  ACCOUNT_REJECTED: 'account-rejected',
  APPLICATION_SUBMITTED: 'application-submitted',
  APPLICATION_APPROVED: 'application-approved',
  APPLICATION_REJECTED: 'application-rejected',
  DOCUMENT_APPROVED: 'document-approved',
  DOCUMENT_REJECTED: 'document-rejected',
  PASSWORD_RESET: 'password-reset',
  EMAIL_VERIFICATION: 'email-verification',
  CREDIT_PURCHASE: 'credit-purchase',
  CREDIT_LOW_BALANCE: 'credit-low-balance'
} as const;

// Rate Limiting
export const RATE_LIMITS = {
  AUTH: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 5
  },
  API: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutes
    MAX_REQUESTS: 100
  },
  UPLOAD: {
    WINDOW_MS: 60 * 1000, // 1 minute
    MAX_REQUESTS: 10
  }
} as const;

// Cache TTL (Time To Live)
export const CACHE_TTL = {
  USER_SESSION: 24 * 60 * 60, // 24 hours
  INCENTIVE_TYPES: 60 * 60, // 1 hour
  COMPANY_PROFILE: 30 * 60, // 30 minutes
  CONSULTANT_PROFILE: 30 * 60, // 30 minutes
  DASHBOARD_STATS: 5 * 60 // 5 minutes
} as const;

// JWT Token Expiry
export const JWT_EXPIRY = {
  ACCESS_TOKEN: '15m',
  REFRESH_TOKEN: '7d',
  EMAIL_VERIFICATION: '24h',
  PASSWORD_RESET: '1h'
} as const;

// Application Defaults
export const DEFAULTS = {
  LANGUAGE: 'tr',
  TIMEZONE: 'Europe/Istanbul',
  CURRENCY: 'TRY',
  DATE_FORMAT: 'DD/MM/YYYY',
  TIME_FORMAT: 'HH:mm'
} as const;