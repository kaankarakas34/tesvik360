import { Router } from 'express';
import { chatController } from '../controllers/chatController';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticate, authorize } from '../middleware/auth';
import { UserRole } from '@prisma/client';

const router = Router();

// Apply authentication and authorization middleware to all chat routes
router.use(authenticate);
router.use(authorize(UserRole.COMPANY, UserRole.CONSULTANT));

// Get all chat rooms for the authenticated user
router.get('/rooms', asyncHandler(chatController.getChatRooms));

// Create a new chat room
router.post('/rooms', asyncHandler(chatController.createChatRoom));

// Get messages for a specific chat room
router.get('/:chatId/messages', asyncHandler(chatController.getMessages));

// Send a message to a specific chat room
router.post('/:chatId/messages', asyncHandler(chatController.sendMessage));

// Mark messages as read in a specific chat room
router.patch('/:chatId/read', asyncHandler(chatController.markAsRead));

export default router;