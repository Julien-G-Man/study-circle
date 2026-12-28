import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { loadConfig } from '../src/config.js';

test('uses development defaults', () => {
  const config = loadConfig({});
  assert.equal(config.port, 3001);
  assert.equal(config.isProduction, false);
  assert.ok(path.isAbsolute(config.databasePath));
});

test('rejects an invalid port', () => {
  assert.throws(() => loadConfig({ PORT: 'abc' }), /PORT/);
});

test('requires a database path in production', () => {
  assert.throws(() => loadConfig({ NODE_ENV: 'production' }), /DATABASE_PATH/);
});
