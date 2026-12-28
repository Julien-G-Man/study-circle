import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { loadConfig } from '../src/config.js';

test('uses development defaults', () => {
  const config = loadConfig({});
  assert.equal(config.port, 3001);
  assert.equal(config.isProduction, false);
  assert.ok(path.isAbsolute(config.databasePath));
  assert.equal(config.appOrigin, 'http://localhost:5173');
  assert.equal(config.trustProxyHops, 0);
});

test('rejects an invalid port', () => {
  assert.throws(() => loadConfig({ PORT: 'abc' }), /PORT/);
});

test('requires a database path and origin in production', () => {
  assert.throws(() => loadConfig({ NODE_ENV: 'production' }), /DATABASE_PATH.*APP_ORIGIN/);
});

test('reduces the application origin to scheme, host and port', () => {
  assert.equal(loadConfig({ APP_ORIGIN: 'https://example.com/app/' }).appOrigin, 'https://example.com');
  assert.throws(() => loadConfig({ APP_ORIGIN: 'example.com' }), /APP_ORIGIN/);
});
