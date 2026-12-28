import assert from 'node:assert/strict';
import { test } from 'node:test';
import { openDatabase } from '../src/db/connection.js';
import { migrate } from '../src/db/migrate.js';
import { createAuthRepository } from '../src/modules/auth/repository.js';
import { createAuthService } from '../src/modules/auth/service.js';

const MINUTE = 60 * 1000;
const ACCOUNT = { fullName: 'Ama', email: 'ama@example.com', programme: null, password: 'correct horse battery' };

function setup() {
  const db = openDatabase(':memory:');
  migrate(db);
  const clock = { time: Date.parse('2026-01-01T00:00:00.000Z') };
  const service = createAuthService({ repository: createAuthRepository(db), now: () => new Date(clock.time) });
  return { db, clock, service };
}

test('stores hashes instead of the password and session token (SEC-1, SEC-2)', async () => {
  const { db, service } = setup();
  const { token } = await service.register(ACCOUNT);
  assert.match(db.prepare('SELECT password_hash FROM users').pluck().get(), /^\$argon2id\$/);
  assert.notEqual(db.prepare('SELECT token_hash FROM sessions').pluck().get(), token);
});

test('concurrent registrations with one email create one account', async () => {
  const { db, service } = setup();
  const results = await Promise.allSettled([service.register(ACCOUNT), service.register(ACCOUNT)]);
  const failure = results.find((result) => result.status === 'rejected');
  assert.equal(failure.reason.code, 'EMAIL_TAKEN');
  assert.equal(db.prepare('SELECT count(*) FROM users').pluck().get(), 1);
});

test('a session ends after 30 idle minutes and activity extends it (SEC-6)', async () => {
  const { clock, service } = setup();
  const { token } = await service.register(ACCOUNT);
  clock.time += 29 * MINUTE;
  assert.ok(service.authenticate(token));
  clock.time += 29 * MINUTE;
  assert.ok(service.authenticate(token));
  clock.time += 30 * MINUTE;
  assert.equal(service.authenticate(token), null);
});

test('a session ends after 8 hours despite activity (SEC-6)', async () => {
  const { clock, service } = setup();
  const { token } = await service.register(ACCOUNT);
  for (let elapsed = 20; elapsed < 480; elapsed += 20) {
    clock.time += 20 * MINUTE;
    assert.ok(service.authenticate(token));
  }
  clock.time += 20 * MINUTE;
  assert.equal(service.authenticate(token), null);
});

test('login replaces the previous session and removes stale ones (SEC-4)', async () => {
  const { db, clock, service } = setup();
  await service.register(ACCOUNT);
  clock.time += 31 * MINUTE;
  const first = await service.login(ACCOUNT);
  const second = await service.login({ ...ACCOUNT, previousToken: first.token });
  assert.equal(service.authenticate(first.token), null);
  assert.ok(service.authenticate(second.token));
  assert.equal(db.prepare('SELECT count(*) FROM sessions').pluck().get(), 1);
});
