import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { CustomError } from '../types';

export const validate = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse({
      body: req.body,
      query: req.query,
      params: req.params
    });

    if (!result.success) {
      const errorMessages = result.error.issues.map((err: any) => {
        const path = err.path.join('.');
        return `${path}: ${err.message}`;
      });
      
      next(new CustomError(`Validation error: ${errorMessages.join(', ')}`, 400));
      return;
    }

    // Update request with validated data
    const validatedData = result.data as any;
    req.body = validatedData.body || req.body;
    req.query = validatedData.query || req.query;
    req.params = validatedData.params || req.params;
    
    next();
  };
};

// Common validation schemas
export const commonSchemas = {
  id: z.object({
    params: z.object({
      id: z.string().uuid('Invalid ID format')
    })
  }),
  
  pagination: z.object({
    query: z.object({
      page: z.string().optional().transform(val => val ? parseInt(val) : 1),
      limit: z.string().optional().transform(val => val ? parseInt(val) : 10),
      search: z.string().optional()
    })
  })
};