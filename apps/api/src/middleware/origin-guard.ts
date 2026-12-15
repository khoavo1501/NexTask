import type { RequestHandler } from 'express';
import { AppError } from '../lib/errors.js';
import { parseCorsOrigins } from '../lib/cors-origins.js';

const unsafeMethods = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

export function createOriginGuard(allowedOrigins: string | string[]): RequestHandler {
  const origins = Array.isArray(allowedOrigins)
    ? allowedOrigins
    : parseCorsOrigins(allowedOrigins);

  return (request, _response, next) => {
    if (!unsafeMethods.has(request.method)) {
      next();
      return;
    }

    const origin = request.header('origin');
    if (origin && !origins.includes(origin)) {
      next(new AppError(403, 'FORBIDDEN', 'Origin không được phép'));
      return;
    }

    next();
  };
}
