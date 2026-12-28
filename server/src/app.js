import express from 'express';
import helmet from 'helmet';
import { pingDatabase } from './db/connection.js';
import { AppError } from './shared/errors.js';
import { errorHandler } from './shared/middleware/errorHandler.js';
import { requestLogger } from './shared/middleware/requestLogger.js';

export function createApp({ db, logger }) {
  const app = express();

  app.use(requestLogger(logger));
  app.use(helmet());
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_req, res) => {
    pingDatabase(db);
    res.json({ status: 'ok' });
  });

  app.use('/api', () => {
    throw new AppError('NOT_FOUND');
  });
  app.use(errorHandler(logger));

  return app;
}
