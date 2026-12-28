import { ipKeyGenerator, rateLimit as createLimiter } from 'express-rate-limit';
import { AppError } from '../errors.js';

/** Limits by IP address, narrowed further by the optional `keyBy(req)` value. */
export function rateLimit({ windowMs, limit, keyBy = () => '' }) {
  return createLimiter({
    windowMs,
    limit,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${keyBy(req)}`,
    handler: (_req, _res, next) => next(new AppError('RATE_LIMITED')),
  });
}
