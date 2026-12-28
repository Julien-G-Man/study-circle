import crypto from 'node:crypto';
import { AppError } from '../errors.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

export function requireOrigin(appOrigin) {
  return (req, _res, next) => {
    if (!SAFE_METHODS.has(req.method) && req.headers.origin !== appOrigin) throw new AppError('CSRF_INVALID');
    next();
  };
}

/** Runs after requireAuth, which provides the token stored in the session. */
export function requireCsrfToken(req, _res, next) {
  if (!SAFE_METHODS.has(req.method) && !isEqual(req.get('X-CSRF-Token') ?? '', req.session.csrfToken)) {
    throw new AppError('CSRF_INVALID');
  }
  next();
}

function isEqual(received, expected) {
  const digest = (value) => crypto.createHash('sha256').update(value).digest();
  return crypto.timingSafeEqual(digest(received), digest(expected));
}
