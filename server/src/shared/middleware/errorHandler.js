import { AppError } from '../errors.js';

export function errorHandler(logger) {
  return (err, _req, res, next) => {
    if (res.headersSent) return next(err);

    const error = toAppError(err);
    if (error.code === 'INTERNAL') logger.error('unhandled error', { stack: err?.stack ?? String(err) });

    const body = { code: error.code, message: error.message };
    if (error.code === 'VALIDATION_ERROR') body.details = error.details ?? [];
    res.status(error.status).json({ error: body });
  };
}

function toAppError(err) {
  if (err instanceof AppError) return err;
  // Express raises 4xx errors itself for malformed JSON, oversized bodies and bad URL encoding.
  if (err?.status >= 400 && err.status < 500) return new AppError('VALIDATION_ERROR');
  return new AppError('INTERNAL');
}
