import express from 'express';
import helmet from 'helmet';
import { pingDatabase } from './db/connection.js';
import { createAnnouncementsRepository } from './modules/announcements/repository.js';
import { createAnnouncementsRouter } from './modules/announcements/routes.js';
import { createAnnouncementsService } from './modules/announcements/service.js';
import { createAuthRepository } from './modules/auth/repository.js';
import { createAuthRouter } from './modules/auth/routes.js';
import { createAuthService } from './modules/auth/service.js';
import { createGroupsRepository } from './modules/groups/repository.js';
import { createGroupsRouter, createMyGroupsRouter } from './modules/groups/routes.js';
import { createGroupsService } from './modules/groups/service.js';
import { AppError } from './shared/errors.js';
import { requireOrigin } from './shared/middleware/csrf.js';
import { errorHandler } from './shared/middleware/errorHandler.js';
import { requestLogger } from './shared/middleware/requestLogger.js';
import { requireAuth, sessionCookieName } from './shared/middleware/requireAuth.js';
import { serveClient } from './shared/serveClient.js';

export function createApp({ db, logger, config, clientDirectory }) {
  const app = express();
  const authService = createAuthService({ repository: createAuthRepository(db) });
  const groupsService = createGroupsService({ repository: createGroupsRepository(db) });
  const announcementsService = createAnnouncementsService({
    repository: createAnnouncementsRepository(db),
    groupsService,
  });
  const authGuard = requireAuth({
    authenticate: authService.authenticate,
    cookieName: sessionCookieName(config.isProduction),
  });

  app.set('trust proxy', config.trustProxyHops);

  app.use(requestLogger(logger));
  app.use(helmet());
  app.use(express.json({ limit: '100kb' }));
  app.use('/api', requireOrigin(config.appOrigin));

  app.get('/api/health', (_req, res) => {
    pingDatabase(db);
    res.json({ status: 'ok' });
  });

  app.use('/api/auth', createAuthRouter({ service: authService, requireAuth: authGuard, config }));
  app.use('/api/me/groups', createMyGroupsRouter({ service: groupsService, requireAuth: authGuard }));
  app.use(
    '/api/groups/:id/announcements',
    createAnnouncementsRouter({ service: announcementsService, requireAuth: authGuard }),
  );
  app.use('/api/groups', createGroupsRouter({ service: groupsService, requireAuth: authGuard }));

  app.use('/api', () => {
    throw new AppError('NOT_FOUND');
  });
  if (clientDirectory) app.use(serveClient(clientDirectory));
  app.use(errorHandler(logger));

  return app;
}
