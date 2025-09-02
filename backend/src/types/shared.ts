// Shared types for the application

export enum UserRole {
  ADMIN = 'ADMIN',
  COMPANY = 'COMPANY',
  CONSULTANT = 'CONSULTANT'
}

export enum ApplicationStatus {
  DRAFT = 'DRAFT',
  REVIEW = 'REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  COMPLETED = 'COMPLETED'
}

export enum DocumentStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum MessageType {
  TEXT = 'TEXT',
  FILE = 'FILE'
}

export enum QuestionStatus {
  OPEN = 'OPEN',
  ANSWERED = 'ANSWERED'
}

export enum CreditTransactionType {
  PURCHASE = 'PURCHASE',
  USAGE = 'USAGE',
  REFUND = 'REFUND'
}