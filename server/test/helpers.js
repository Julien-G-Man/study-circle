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

export async function startApp(t, env = {}) {
  const lines = [];
  const db = openDatabase(':memory:');
  migrate(db);
  const config = loadConfig({ ALLOWED_EMAIL_DOMAIN: 'example.com', ...env });
  const url = await serve(t, createApp({ db, config, logger: createLogger((line) => lines.push(line)) }));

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
