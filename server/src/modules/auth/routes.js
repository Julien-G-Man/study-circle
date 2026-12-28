import { Router } from 'express';
import { requireCsrfToken } from '../../shared/middleware/csrf.js';
import { rateLimit } from '../../shared/middleware/rateLimit.js';
import { readCookie, sessionCookieName } from '../../shared/middleware/requireAuth.js';
import { emptySchema } from '../../shared/schemas.js';
import { validate } from '../../shared/validate.js';
import { createRegisterSchema, loginSchema } from './schemas.js';

const MINUTE_MS = 60 * 1000;

export function createAuthRouter({ service, requireAuth, config }) {
  const router = Router();
  const cookieName = sessionCookieName(config.isProduction);
  const cookieOptions = { httpOnly: true, sameSite: 'lax', path: '/', secure: config.isProduction };

  const registerLimit = rateLimit({ windowMs: 60 * MINUTE_MS, limit: config.registrationsPerHour });
  const loginLimit = rateLimit({ windowMs: 15 * MINUTE_MS, limit: 10, keyBy: (req) => req.valid.body.email });

  const sendSession = (res, status, { user, token, csrfToken }) =>
    res.cookie(cookieName, token, cookieOptions).status(status).json({ user, csrfToken });

  router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  router.post(
    '/register',
    validate({ query: emptySchema, body: createRegisterSchema(config.allowedEmailDomain) }),
    registerLimit,
    async (req, res) => {
      const { fullName, email, programme, password } = req.valid.body;
      const previousToken = readCookie(req, cookieName);
      sendSession(res, 201, await service.register({ fullName, email, programme, password, previousToken }));
    },
  );

  router.post('/login', validate({ query: emptySchema, body: loginSchema }), loginLimit, async (req, res) => {
    const { email, password } = req.valid.body;
    sendSession(res, 200, await service.login({ email, password, previousToken: readCookie(req, cookieName) }));
  });

  router.post('/logout', requireAuth, requireCsrfToken, validate({ query: emptySchema }), (req, res) => {
    service.logout(req.session.token);
    res.clearCookie(cookieName, cookieOptions).status(204).end();
  });

  router.get('/me', requireAuth, validate({ query: emptySchema }), (req, res) => {
    res.json({ user: req.user, csrfToken: req.session.csrfToken });
  });

  return router;
}
