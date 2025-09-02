import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import app from './app';

// Load environment variables
dotenv.config();

const PORT = parseInt(process.env.PORT || '3002', 10);

// Initialize Prisma
export const prisma = new PrismaClient();



// Start server
const server = app.listen(PORT, '192.168.1.155', () => {
  console.log(`🚀 Server running on http://192.168.1.155:${PORT}`);
  console.log(`📊 Health check: http://192.168.1.155:${PORT}/health`);
  console.log(`📚 API docs: http://192.168.1.155:${PORT}/api-docs`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await prisma.$disconnect();
  server.close(() => {
    console.log('Process terminated');
  });
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  await prisma.$disconnect();
  server.close(() => {
    console.log('Process terminated');
  });
});

export default server;