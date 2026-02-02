import type {Request, Response, NextFunction} from 'express';
import {validationResult} from 'express-validator';
import {errorResponse} from '../utils/response';

export function validateRequest(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const fieldErrors: Record<string, string> = {};

    errors.array().forEach(error => {
      if (error.type === 'field') {
        fieldErrors[error.path] = error.msg;
      }
    });

    res
      .status(400)
      .json(
        errorResponse(
          'VALIDATION_ERROR',
          'Request validation failed',
          fieldErrors,
        ),
      );
    return;
  }

  next();
}
