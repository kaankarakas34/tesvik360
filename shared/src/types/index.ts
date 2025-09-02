// User Types
export enum UserRole {
  ADMIN = 'ADMIN',
  COMPANY = 'COMPANY',
  CONSULTANT = 'CONSULTANT'
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  phone?: string;
  isActive: boolean;
  isApproved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Company Types
export interface Company {
  id: string;
  userId: string;
  companyName: string;
  taxNumber: string;
  address: string;
  sector: string;
  employeeCount: number;
  isApproved: boolean;
  approvedAt?: Date;
  approvedBy?: string;
  user?: User;
}

// Consultant Types
export interface Consultant {
  id: string;
  userId: string;
  experience: number;
  specialization: string[];
  cv?: string;
  coverLetter?: string;
  isApproved: boolean;
  approvedAt?: Date;
  approvedBy?: string;
  user?: User;
}

// Application Types
export enum ApplicationStatus {
  DRAFT = 'DRAFT',
  REVIEW = 'REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED'
}

export interface IncentiveType {
  id: string;
  name: string;
  description: string;
  requirements: string[];
  maxAmount: number;
  isActive: boolean;
}

export interface Application {
  id: string;
  companyId: string;
  incentiveTypeId: string;
  status: ApplicationStatus;
  consultantId?: string;
  totalAmount?: number;
  submittedAt?: Date;
  approvedAt?: Date;
  company?: Company;
  incentiveType?: IncentiveType;
  consultant?: Consultant;
  documents?: Document[];
  chatMessages?: ChatMessage[];
}

// Document Types
export enum DocumentStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export interface Document {
  id: string;
  applicationId: string;
  fileName: string;
  filePath: string;
  fileType: string;
  uploadedBy: string;
  status: DocumentStatus;
  uploadedAt: Date;
  comments?: string;
}

// Chat Types
export enum MessageType {
  TEXT = 'TEXT',
  FILE = 'FILE'
}

export interface ChatMessage {
  id: string;
  applicationId: string;
  senderId: string;
  message: string;
  messageType: MessageType;
  createdAt: Date;
  sender?: User;
}

// Credit Types
export enum CreditTransactionType {
  PURCHASE = 'PURCHASE',
  USAGE = 'USAGE',
  REFUND = 'REFUND'
}

export interface Credit {
  id: string;
  companyId: string;
  amount: number;
  usedAmount: number;
  expiresAt: Date;
  company?: Company;
}

export interface CreditTransaction {
  id: string;
  companyId: string;
  type: CreditTransactionType;
  amount: number;
  description: string;
  createdAt: Date;
  company?: Company;
}

// Question Types
export enum QuestionStatus {
  OPEN = 'OPEN',
  ANSWERED = 'ANSWERED'
}

export interface Question {
  id: string;
  companyId: string;
  consultantId?: string;
  question: string;
  answer?: string;
  status: QuestionStatus;
  category: string;
  createdAt: Date;
  answeredAt?: Date;
  company?: Company;
  consultant?: Consultant;
}

// Checkup Types
export interface Checkup {
  id: string;
  companyId: string;
  data: Record<string, any>;
  result: Record<string, any>;
  creditsUsed: number;
  createdAt: Date;
  company?: Company;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T = any> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterCompanyRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  companyName: string;
  taxNumber: string;
  address: string;
  sector: string;
  employeeCount: number;
}

export interface RegisterConsultantRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  experience: number;
  specialization: string[];
  coverLetter?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// Socket Events
export interface SocketEvents {
  'join-room': (applicationId: string) => void;
  'leave-room': (applicationId: string) => void;
  'send-message': (data: { applicationId: string; message: string; messageType: MessageType }) => void;
  'message-received': (message: ChatMessage) => void;
  'user-typing': (data: { applicationId: string; userId: string }) => void;
  'user-stopped-typing': (data: { applicationId: string; userId: string }) => void;
  'user-online': (userId: string) => void;
  'user-offline': (userId: string) => void;
}

// Theme Types
export interface Theme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
  warning: string;
  success: string;
  info: string;
}

export const redTheme: Theme = {
  primary: '#DC2626', // Red-600
  secondary: '#EF4444', // Red-500
  accent: '#F87171', // Red-400
  background: '#FFFFFF',
  surface: '#F9FAFB', // Gray-50
  text: '#111827', // Gray-900
  textSecondary: '#6B7280', // Gray-500
  border: '#E5E7EB', // Gray-200
  error: '#DC2626', // Red-600
  warning: '#F59E0B', // Amber-500
  success: '#10B981', // Emerald-500
  info: '#3B82F6' // Blue-500
};