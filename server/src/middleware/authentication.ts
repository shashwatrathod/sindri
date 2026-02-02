import type {Request} from 'express';
import {UnauthorizedError} from '../utils/errors';

export function expressAuthentication(
  request: Request,
  securityName: string,
): Promise<{userId: string}> {
  if (securityName === 'user_id_header') {
    const userId = request.header('X-User-Id');

    if (!userId) {
      return Promise.reject(
        new UnauthorizedError('User ID header (X-User-Id) is required'),
      );
    }

    return Promise.resolve({userId});
  }

  return Promise.reject(new UnauthorizedError('Unknown authentication scheme'));
}
