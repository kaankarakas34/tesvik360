import { Request, Response } from 'express';
import { AuthRequest, ApiResponse } from '../types';
import { prisma } from '../server';

class ChatController {
  // Get all chat rooms for a user
  async getChatRooms(req: AuthRequest, res: Response) {
    try {
      const userId = req.user?.id;
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }

      const chatRooms = await prisma.chatRoom.findMany({
        where: {
          OR: [
            { userId: userId },
            { consultantId: userId }
          ]
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          consultant: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          messages: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            include: {
              sender: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true
                }
              }
            }
          }
        },
        orderBy: { updatedAt: 'desc' }
      });

      const response: ApiResponse = {
        success: true,
        data: { chatRooms },
        message: 'Chat rooms retrieved successfully'
      };
      res.json(response);
    } catch (error) {
      console.error('Error getting chat rooms:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Get messages for a specific chat room
  async getMessages(req: AuthRequest, res: Response) {
    try {
      const { chatId } = req.params;
      const userId = req.user?.id;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 50;
      const skip = (page - 1) * limit;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }

      // Verify user has access to this chat room
      const chatRoom = await prisma.chatRoom.findFirst({
        where: {
          id: chatId,
          OR: [
            { userId: userId },
            { consultantId: userId }
          ]
        }
      });

      if (!chatRoom) {
        return res.status(404).json({
          success: false,
          message: 'Chat room not found or access denied'
        });
      }

      const messages = await prisma.message.findMany({
        where: { chatRoomId: chatId },
        include: {
            sender: {
               select: {
                 id: true,
                 firstName: true,
                 lastName: true
               }
             }
          },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      });

      const totalMessages = await prisma.message.count({
        where: { chatRoomId: chatId }
      });

      const response: ApiResponse = {
        success: true,
        data: {
          messages: messages.reverse(), // Reverse to show oldest first
          pagination: {
            page,
            limit,
            total: totalMessages,
            totalPages: Math.ceil(totalMessages / limit)
          }
        },
        message: 'Messages retrieved successfully'
      };
      res.json(response);
    } catch (error) {
      console.error('Error getting messages:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Send a new message
  async sendMessage(req: AuthRequest, res: Response) {
    try {
      const { chatId } = req.params;
      const { content, type = 'text' } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }

      if (!content || content.trim() === '') {
        return res.status(400).json({
          success: false,
          message: 'Message content is required'
        });
      }

      // Verify user has access to this chat room
      const chatRoom = await prisma.chatRoom.findFirst({
        where: {
          id: chatId,
          OR: [
            { userId: userId },
            { consultantId: userId }
          ]
        }
      });

      if (!chatRoom) {
        return res.status(404).json({
          success: false,
          message: 'Chat room not found or access denied'
        });
      }

      // Create the message
      const message = await prisma.message.create({
        data: {
          content: content.trim(),
          type,
          senderId: userId,
          chatRoomId: chatId
        },
        include: {
          sender: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          }
        }
      });

      // Update chat room's last activity
      await prisma.chatRoom.update({
        where: { id: chatId },
        data: { updatedAt: new Date() }
      });



      const response: ApiResponse = {
        success: true,
        data: { message },
        message: 'Message sent successfully'
      };
      res.status(201).json(response);
    } catch (error) {
      console.error('Error sending message:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Create a new chat room
  async createChatRoom(req: AuthRequest, res: Response) {
    try {
      const { consultantId, subject } = req.body;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }

      if (!consultantId) {
        return res.status(400).json({
          success: false,
          message: 'Consultant ID is required'
        });
      }

      // Check if consultant exists and is active
      const consultant = await prisma.user.findFirst({
        where: {
          id: consultantId,
          role: 'CONSULTANT',
          isActive: true
        }
      });

      if (!consultant) {
        return res.status(404).json({
          success: false,
          message: 'Consultant not found or inactive'
        });
      }

      // Check if chat room already exists between these users
      const existingChatRoom = await prisma.chatRoom.findFirst({
        where: {
          userId: userId,
          consultantId: consultantId
        }
      });

      if (existingChatRoom) {
        return res.status(200).json({
          success: true,
          data: { chatRoom: existingChatRoom },
          message: 'Chat room already exists'
        });
      }

      // Create new chat room
      const chatRoom = await prisma.chatRoom.create({
        data: {
          userId: userId,
          consultantId: consultantId,
          subject: subject || 'Danışmanlık Görüşmesi',
          status: 'ACTIVE'
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          consultant: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });

      // Real-time notification removed (Socket.IO dependency eliminated)

      const response: ApiResponse = {
        success: true,
        data: { chatRoom },
        message: 'Chat room created successfully'
      };
      res.status(201).json(response);
    } catch (error) {
      console.error('Error creating chat room:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Mark messages as read
  async markAsRead(req: AuthRequest, res: Response) {
    try {
      const { chatId } = req.params;
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Unauthorized'
        });
      }

      // Verify user has access to this chat room
      const chatRoom = await prisma.chatRoom.findFirst({
        where: {
          id: chatId,
          OR: [
            { userId: userId },
            { consultantId: userId }
          ]
        }
      });

      if (!chatRoom) {
        return res.status(404).json({
          success: false,
          message: 'Chat room not found or access denied'
        });
      }

      // Mark all unread messages as read
      await prisma.message.updateMany({
        where: {
          chatRoomId: chatId,
          senderId: { not: userId },
          isRead: false
        },
        data: {
          isRead: true
        }
      });

      const response: ApiResponse = {
        success: true,
        message: 'Messages marked as read'
      };
      res.json(response);
    } catch (error) {
      console.error('Error marking messages as read:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

export const chatController = new ChatController();