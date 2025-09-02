import { Request, Response } from 'express';
import { AuthRequest, ApiResponse } from '../types';

class DocumentController {
  async getDocuments(req: AuthRequest, res: Response) {
    const response: ApiResponse = {
      success: true,
      data: { documents: [] },
      message: 'Documents endpoint - coming soon'
    };
    res.json(response);
  }
}

export const documentController = new DocumentController();