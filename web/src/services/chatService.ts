import { io, Socket } from 'socket.io-client';
import { apiRequest } from './api';
import { API_ENDPOINTS, SOCKET_URL, buildEndpoint } from '../config/api';

export interface ChatRoom {
  id: string;
  subject: string;
  status: string;
  userId: string;
  consultantId: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar?: string;
  };
  consultant: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar?: string;
    specialization?: string;
  };
  messages?: Message[];
}

export interface Message {
  id: string;
  content: string;
  type: 'text' | 'image' | 'file';
  senderId: string;
  chatRoomId: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
  updatedAt: string;
  sender: {
    id: string;
    firstName: string;
    lastName: string;
    avatar?: string;
  };
  attachments?: Attachment[];
}

export interface Attachment {
  id: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
}

export interface CreateChatRoomData {
  consultantId: string;
  subject?: string;
}

export interface SendMessageData {
  content: string;
  type?: 'text' | 'image' | 'file';
}

class ChatService {
  private socket: Socket | null = null;
  private isConnected = false;

  // Initialize Socket.IO connection
  connect(token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const serverUrl = SOCKET_URL;

        this.socket = io(serverUrl, {
          auth: {
            token
          },
          transports: ['websocket', 'polling']
        });

        this.socket.on('connect', () => {
          console.log('✅ Connected to chat server');
          this.isConnected = true;
          resolve();
        });

        this.socket.on('connect_error', (error) => {
          console.error('❌ Chat connection error:', error);
          this.isConnected = false;
          reject(error);
        });

        this.socket.on('disconnect', () => {
          console.log('🔌 Disconnected from chat server');
          this.isConnected = false;
        });

      } catch (error) {
        reject(error);
      }
    });
  }

  // Disconnect from Socket.IO
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
    }
  }

  // Join user's personal room
  joinUserRoom(userId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('join-user-room', userId);
    }
  }

  // Join a specific chat room
  joinChatRoom(chatId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('join-chat', chatId);
    }
  }

  // Leave a specific chat room
  leaveChatRoom(chatId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('leave-chat', chatId);
    }
  }

  // Send a message via Socket.IO
  sendMessageSocket(data: any): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('send-message', data);
    }
  }

  // Start typing indicator
  startTyping(chatId: string, userId: string, userName: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing-start', { chatId, userId, userName });
    }
  }

  // Stop typing indicator
  stopTyping(chatId: string, userId: string): void {
    if (this.socket && this.isConnected) {
      this.socket.emit('typing-stop', { chatId, userId });
    }
  }

  // Listen for new messages
  onNewMessage(callback: (message: any) => void): void {
    if (this.socket) {
      this.socket.on('new-message', callback);
    }
  }

  // Listen for new chat rooms
  onNewChatRoom(callback: (data: any) => void): void {
    if (this.socket) {
      this.socket.on('new-chat-room', callback);
    }
  }

  // Listen for typing indicators
  onUserTyping(callback: (data: { userId: string; userName: string }) => void): void {
    if (this.socket) {
      this.socket.on('user-typing', callback);
    }
  }

  onUserStoppedTyping(callback: (data: { userId: string }) => void): void {
    if (this.socket) {
      this.socket.on('user-stopped-typing', callback);
    }
  }

  // Listen for message errors
  onMessageError(callback: (error: any) => void): void {
    if (this.socket) {
      this.socket.on('message-error', callback);
    }
  }

  // Remove all event listeners
  removeAllListeners(): void {
    if (this.socket) {
      this.socket.removeAllListeners();
    }
  }

  // Check connection status
  isSocketConnected(): boolean {
    return this.isConnected && this.socket?.connected === true;
  }

  // API Methods

  // Get all chat rooms
  async getChatRooms(): Promise<{ chatRooms: ChatRoom[] }> {
    const response = await apiRequest(API_ENDPOINTS.CHAT.ROOMS, {
      method: 'GET'
    });
    return response.data;
  }

  // Create a new chat room
  async createChatRoom(data: CreateChatRoomData): Promise<{ chatRoom: ChatRoom }> {
    const response = await apiRequest(API_ENDPOINTS.CHAT.ROOMS, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return response.data;
  }

  // Get messages for a chat room
  async getMessages(chatId: string, page = 1, limit = 50): Promise<{
    messages: Message[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  }> {
    const endpoint = buildEndpoint(API_ENDPOINTS.CHAT.MESSAGES, { chatId });
    const response = await apiRequest(`${endpoint}?page=${page}&limit=${limit}`, {
      method: 'GET'
    });
    return response.data;
  }

  // Send a message
  async sendMessage(chatId: string, data: SendMessageData): Promise<{ message: Message }> {
    const endpoint = buildEndpoint(API_ENDPOINTS.CHAT.MESSAGES, { chatId });
    const response = await apiRequest(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
    return response.data;
  }

  // Mark messages as read
  async markAsRead(chatId: string): Promise<void> {
    const endpoint = buildEndpoint(API_ENDPOINTS.CHAT.MARK_READ, { chatId });
    await apiRequest(endpoint, {
      method: 'PATCH'
    });
  }
}

export const chatService = new ChatService();
export default chatService;