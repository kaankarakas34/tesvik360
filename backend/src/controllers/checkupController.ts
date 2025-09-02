import { Request, Response } from 'express';
import { AuthRequest, ApiResponse } from '../types';

class CheckupController {
  async getCheckups(req: AuthRequest, res: Response) {
    const response: ApiResponse = {
      success: true,
      data: { checkups: [] },
      message: 'Checkups endpoint - coming soon'
    };
    res.json(response);
  }
}

export const checkupController = new CheckupController();