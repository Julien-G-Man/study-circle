import assert from 'node:assert/strict';
import { test } from 'node:test';
import express from 'express';
import { createLogger } from '../src/shared/logger.js';
import { requireCsrfToken, requireOrigin } from '../src/shared/middleware/csrf.js';
import { errorHandler } from '../src/shared/middleware/errorHandler.js';
import { rateLimit } from '../src/shared/middleware/rateLimit.js';
import { requireAuth } from '../src/shared/middleware/requireAuth.js';
import { serve } from './helpers.js';

const ORIGIN = 'http://localhost:5173';

function start(t, ...middleware) {
  const app = express();
  app.all('/', ...middleware, (req, res) => res.json({ user: req.user ?? null }));
  app.use(errorHandler(createLogger(() => {})));
  return serve(t, app);
}

const errorCode = async (res) => (await res.json()).error.code;

test('requireAuth accepts only a valid session cookie', async (t) => {
  const authenticate = (token) => (token === 'good' ? { user: { id: 1 }, csrfToken: 'csrf' } : null);
  const url = await start(t, requireAuth({ authenticate, cookieName: 'sid' }));

  const res = await fetch(url, { headers: { Cookie: 'other=1; sid=good' } });
  assert.deepEqual(await res.json(), { user: { id: 1 } });
  for (const headers of [{}, { Cookie: 'sid=bad' }, { Cookie: 'xsid=good' }]) {
    assert.equal(await errorCode(await fetch(url, { headers })), 'UNAUTHENTICATED');
  }
});

test('requireOrigin rejects missing and foreign origins on state changes (SEC-10)', async (t) => {
  const url = await start(t, requireOrigin(ORIGIN));
  assert.equal((await fetch(url)).status, 200);
  assert.equal((await fetch(url, { method: 'POST', headers: { Origin: ORIGIN } })).status, 200);
  for (const headers of [{}, { Origin: 'null' }, { Origin: `${ORIGIN}.evil.example` }]) {
    assert.equal(await errorCode(await fetch(url, { method: 'POST', headers })), 'CSRF_INVALID');
  }
});

test('requireCsrfToken rejects missing and wrong tokens on state changes (SEC-9)', async (t) => {
  const withSession = (req, _res, next) => {
    req.session = { csrfToken: 'csrf' };
    next();
  };
  const url = await start(t, withSession, requireCsrfToken);
  assert.equal((await fetch(url)).status, 200);
  assert.equal((await fetch(url, { method: 'DELETE', headers: { 'X-CSRF-Token': 'csrf' } })).status, 200);
  for (const headers of [{}, { 'X-CSRF-Token': 'wrong' }]) {
    assert.equal(await errorCode(await fetch(url, { method: 'DELETE', headers })), 'CSRF_INVALID');
  }
});

test('rateLimit counts each key separately and sends Retry-After (SEC-15)', async (t) => {
  const url = await start(t, rateLimit({ windowMs: 60_000, limit: 1, keyBy: (req) => req.query.key }));
  assert.equal((await fetch(`${url}?key=a`)).status, 200);
  assert.equal((await fetch(`${url}?key=b`)).status, 200);
  const res = await fetch(`${url}?key=a`);
  assert.equal(res.status, 429);
  assert.ok(Number(res.headers.get('retry-after')) > 0);
  assert.equal(await errorCode(res), 'RATE_LIMITED');
});
