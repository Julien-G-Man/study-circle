import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readSession, startApp } from './helpers.js';

const ACCOUNT = { fullName: 'Ama Mensah', email: 'Ama@Example.com', password: 'correct horse battery' };
const CREDENTIALS = { email: 'ama@example.com', password: ACCOUNT.password };

const errorOf = async (res) => (await res.json()).error;
const register = (request, body = ACCOUNT) => request('POST', '/api/auth/register', { body });

test('register logs the user in without exposing the hash', async (t) => {
  const { request } = await startApp(t);
  const res = await register(request);
  assert.equal(res.status, 201);
  assert.match(res.headers.getSetCookie()[0], /^sid=[\w-]{43}; Path=\/; HttpOnly; SameSite=Lax$/);

  const session = await readSession(res);
  assert.deepEqual(Object.keys(session.user), ['id', 'fullName', 'email', 'programme', 'createdAt']);
  assert.equal(session.user.email, 'ama@example.com');
  assert.equal(session.user.programme, null);

  const me = await request('GET', '/api/auth/me', { session });
  assert.deepEqual(await me.json(), { user: session.user, csrfToken: session.csrfToken });
});

test('production uses a secure host-only cookie (SEC-3)', async (t) => {
  const env = { NODE_ENV: 'production', DATABASE_PATH: 'unused.db', APP_ORIGIN: 'https://example.com' };
  const { request } = await startApp(t, env);
  const cookie = (await register(request)).headers.getSetCookie()[0];
  assert.match(cookie, /^__Host-sid=[\w-]{43}; Path=\/; HttpOnly; Secure; SameSite=Lax$/);
});

test('register rejects invalid, unknown and off-domain input', async (t) => {
  const { request } = await startApp(t);
  const cases = [
    ['fullName', { ...ACCOUNT, fullName: ' A ' }],
    ['password', { ...ACCOUNT, password: 'too short' }],
    ['email', { ...ACCOUNT, email: 'ama@sub.example.com' }],
    ['email', { ...ACCOUNT, email: 'not-an-email' }],
    ['id', { ...ACCOUNT, id: 7 }],
  ];
  for (const [field, body] of cases) {
    const error = await errorOf(await register(request, body));
    assert.equal(error.code, 'VALIDATION_ERROR');
    assert.equal(error.details[0].field, field);
  }
});

test('register refuses an email in use', async (t) => {
  const { request } = await startApp(t);
  await register(request);
  const res = await register(request, { ...ACCOUNT, email: 'AMA@example.com' });
  assert.equal(res.status, 409);
  assert.equal((await errorOf(res)).code, 'EMAIL_TAKEN');
});

test('login succeeds, and fails identically for a wrong password and an unknown email (SEC-16)', async (t) => {
  const { request } = await startApp(t);
  await register(request);
  const login = (body) => request('POST', '/api/auth/login', { body });

  assert.equal((await login(CREDENTIALS)).status, 200);
  assert.equal((await login({ email: 'ama' })).status, 400);
  const wrong = await login({ ...CREDENTIALS, password: 'wrong password' });
  const unknown = await login({ ...CREDENTIALS, email: 'kofi@example.com' });
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.deepEqual(await wrong.json(), await unknown.json());
});

test('logout needs a session and CSRF token, then ends the session', async (t) => {
  const { request } = await startApp(t);
  const session = await readSession(await register(request));
  const logout = (options) => request('POST', '/api/auth/logout', options);

  assert.equal((await logout()).status, 401);
  assert.equal((await errorOf(await logout({ session: { ...session, csrfToken: 'x' } }))).code, 'CSRF_INVALID');
  const res = await logout({ session });
  assert.equal(res.status, 204);
  assert.match(res.headers.getSetCookie()[0], /^sid=;.*Expires=Thu, 01 Jan 1970/);
  assert.equal((await request('GET', '/api/auth/me', { session })).status, 401);
});

test('register and login reject a foreign origin (AD-12)', async (t) => {
  const { request } = await startApp(t);
  const headers = { Origin: 'https://evil.example' };
  for (const [path, body] of [['register', ACCOUNT], ['login', CREDENTIALS]]) {
    const res = await request('POST', `/api/auth/${path}`, { body, headers });
    assert.equal((await errorOf(res)).code, 'CSRF_INVALID');
  }
});

test('registration and login attempts are limited (SEC-15)', async (t) => {
  const { request } = await startApp(t, { REGISTRATIONS_PER_HOUR: '1' });
  await register(request);
  assert.equal((await register(request, { ...ACCOUNT, email: 'kofi@example.com' })).status, 429);

  const attempt = () => request('POST', '/api/auth/login', { body: { ...CREDENTIALS, password: 'wrong' } });
  for (let count = 0; count < 10; count += 1) assert.equal((await attempt()).status, 401);
  assert.equal((await errorOf(await attempt())).code, 'RATE_LIMITED');
});
