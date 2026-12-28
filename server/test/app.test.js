import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createApp } from '../src/app.js';
import { openDatabase } from '../src/db/connection.js';
import { createLogger } from '../src/shared/logger.js';
import { serve } from './helpers.js';

async function startApp(t) {
  const lines = [];
  const db = openDatabase(':memory:');
  const url = await serve(t, createApp({ db, logger: createLogger((line) => lines.push(line)) }));
  return { db, url, lines };
}

test('health responds with security headers', async (t) => {
  const { url } = await startApp(t);
  const res = await fetch(`${url}/api/health`);
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { status: 'ok' });
  assert.equal(res.headers.get('x-powered-by'), null);
  assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
});

test('health reports INTERNAL without detail when the database is unavailable', async (t) => {
  const { db, url } = await startApp(t);
  db.close();
  const res = await fetch(`${url}/api/health`);
  assert.equal(res.status, 500);
  assert.deepEqual(await res.json(), { error: { code: 'INTERNAL', message: 'Something went wrong' } });
});

test('unknown API paths return NOT_FOUND', async (t) => {
  const { url } = await startApp(t);
  const res = await fetch(`${url}/api/nothing`);
  assert.equal(res.status, 404);
  assert.equal((await res.json()).error.code, 'NOT_FOUND');
});

test('malformed and oversized JSON return VALIDATION_ERROR', async (t) => {
  const { url } = await startApp(t);
  for (const body of ['{bad', JSON.stringify({ text: 'x'.repeat(101 * 1024) })]) {
    const res = await fetch(`${url}/api/health`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });
    assert.equal(res.status, 400);
    assert.equal((await res.json()).error.code, 'VALIDATION_ERROR');
  }
});

test('request logs leave out the query string (SEC-19)', async (t) => {
  const { url, lines } = await startApp(t);
  await fetch(`${url}/api/health?token=private`);
  const entry = JSON.parse(lines[0]);
  assert.equal(entry.path, '/api/health');
  assert.equal(lines.join('').includes('private'), false);
});
