import type {Request, Response} from 'express';
import {AppError} from '../utils/errors';
import {errorResponse} from '../utils/response';

interface MongoError extends Error {
  code?: number;
  keyPattern?: Record<string, unknown>;
}

export function errorHandler(err: Error, req: Request, res: Response): void {
  // Log error for debugging
  console.error('Error:', err);

  // Handle known AppError instances
  if (err instanceof AppError) {
    res
      .status(err.statusCode)
      .json(errorResponse(err.code, err.message, undefined, err.details));
    return;
  }

  // Handle Mongoose validation errors
  if (err.name === 'ValidationError') {
    res
      .status(400)
      .json(
        errorResponse(
          'VALIDATION_ERROR',
          'Invalid data provided',
          undefined,
          err.message,
        ),
      );
    return;
  }

  // Handle Mongoose duplicate key errors
  if (err.name === 'MongoServerError' && (err as MongoError).code === 11000) {
    res
      .status(409)
      .json(
        errorResponse(
          'DUPLICATE_ENTRY',
          'A record with this data already exists',
          undefined,
          (err as MongoError).keyPattern,
        ),
      );
    return;
  }

  // Handle Mongoose cast errors (invalid ObjectId)
  if (err.name === 'CastError') {
    res
      .status(400)
      .json(errorResponse('INVALID_ID', 'Invalid ID format provided'));
    return;
  }

  // Unknown errors - return 500
  const isDevelopment = process.env.NODE_ENV === 'development';

  res
    .status(500)
    .json(
      errorResponse(
        'INTERNAL_ERROR',
        'An unexpected error occurred',
        undefined,
        isDevelopment ? err.message : undefined,
      ),
    );
}
