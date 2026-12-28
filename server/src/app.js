import express from 'express';
import helmet from 'helmet';
import { pingDatabase } from './db/connection.js';
import { AppError } from './shared/errors.js';
import { requireOrigin } from './shared/middleware/csrf.js';
import { errorHandler } from './shared/middleware/errorHandler.js';
import { requestLogger } from './shared/middleware/requestLogger.js';

export function createApp({ db, logger, config }) {
  const app = express();

  app.set('trust proxy', config.trustProxyHops);

  app.use(requestLogger(logger));
  app.use(helmet());
  app.use(express.json({ limit: '100kb' }));
  app.use('/api', requireOrigin(config.appOrigin));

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
