import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { loadConfig } from '../src/config.js';
import { openDatabase } from '../src/db/connection.js';
import { migrate } from '../src/db/migrate.js';
import { createLogger } from '../src/shared/logger.js';

export async function serve(t, app) {
  const server = app.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');
  return `http://127.0.0.1:${server.address().port}`;
}

export async function startApp(t, env = {}, { clientDirectory } = {}) {
  const lines = [];
  const db = openDatabase(':memory:');
  migrate(db);
  const config = loadConfig({ ALLOWED_EMAIL_DOMAIN: 'example.com', ...env });
  const logger = createLogger((line) => lines.push(line));
  const url = await serve(t, createApp({ db, config, logger, clientDirectory }));

  function request(method, path, { body, session, headers } = {}) {
    return fetch(`${url}${path}`, {
      method,
      headers: {
        Origin: config.appOrigin,
        ...(body && { 'Content-Type': 'application/json' }),
        ...(session && { Cookie: session.cookie, 'X-CSRF-Token': session.csrfToken }),
        ...headers,
      },
      body: body && JSON.stringify(body),
    });
  }
  return { db, url, lines, request };
}

export async function readSession(res) {
  const cookie = res.headers.getSetCookie()[0].split(';')[0];
  return { cookie, ...(await res.json()) };
}

export async function registerUser(request, name) {
  const body = { fullName: `${name} Test`, email: `${name}@example.com`, password: 'correct horse battery' };
  return readSession(await request('POST', '/api/auth/register', { body }));
}

export const daysFromNow = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();

export const groupInput = (overrides) => ({
  course: 'Database Systems',
  topic: 'SQL and Database Design',
  meetsAt: daysFromNow(7),
  location: 'Study Room 2',
  maxMembers: 5,
  ...overrides,
});
