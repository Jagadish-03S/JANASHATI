import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { logger } from '../utils/logger';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  logger.error(`${req.method} ${req.url} - Error: ${err.message || err}`, err.stack);

  // 1. Zod Validation Errors
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // 2. Prisma Known Database Request Errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002': {
        const target = (err.meta?.target as string[])?.join(', ') || 'field';
        res.status(409).json({
          success: false,
          message: `Unique constraint violation. A record with this ${target} already exists.`,
          code: 'DUPLICATE_ENTRY',
        });
        return;
      }
      case 'P2025': {
        res.status(404).json({
          success: false,
          message: 'The requested database record was not found.',
          code: 'RECORD_NOT_FOUND',
        });
        return;
      }
      case 'P2003': {
        res.status(400).json({
          success: false,
          message: 'Foreign key constraint failed. A referenced entity does not exist.',
          code: 'INVALID_RELATION',
        });
        return;
      }
      default:
        res.status(400).json({
          success: false,
          message: `Database error occurred: ${err.message}`,
          code: err.code,
        });
        return;
    }
  }

  // 3. JWT Authentication Errors
  if (err.name === 'JsonWebTokenError') {
    res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    });
    return;
  }

  if (err.name === 'TokenExpiredError') {
    res.status(401).json({
      success: false,
      message: 'Authentication token has expired. Please log in again.',
    });
    return;
  }

  // 4. Multer Upload Errors
  if (err.name === 'MulterError') {
    res.status(400).json({
      success: false,
      message: `File upload error: ${err.message}`,
    });
    return;
  }

  // 5. Explicit Unauthorized Status
  if (err.name === 'UnauthorizedError' || err.status === 401) {
    res.status(401).json({
      success: false,
      message: err.message || 'Unauthorized',
    });
    return;
  }

  // 6. Generic Fallback Error
  const statusCode = err.statusCode || err.status || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  });
};
