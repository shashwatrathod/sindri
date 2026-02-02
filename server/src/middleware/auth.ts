import type {Request, Response, NextFunction} from 'express';
import {UnauthorizedError} from '../utils/errors';

export function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const userId = req.header('X-User-Id');

  if (!userId) {
    throw new UnauthorizedError('User ID header (X-User-Id) is required');
  }

  req.user = {userId};
  next();
}
