import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seedDemo } from '../src/demo/seed.js';
import { createServices } from '../src/services.js';
import { readSession, startApp } from './helpers.js';

const PASSWORD = 'a test passphrase';

test('demo data is usable, and is added only once', async (t) => {
  const { db, request } = await startApp(t);
  assert.equal(await seedDemo(createServices(db), PASSWORD), true);
  assert.equal(await seedDemo(createServices(db), PASSWORD), false);
  assert.equal(db.prepare('SELECT count(*) FROM users').pluck().get(), 4);

  const body = { email: 'ama@example.com', password: PASSWORD };
  const session = await readSession(await request('POST', '/api/auth/login', { body }));
  const read = async (path) => (await request('GET', path, { session })).json();

  const mine = await read('/api/me/groups');
  assert.deepEqual(mine.items.map((group) => [group.course, group.isLeader]), [
    ['Database Systems', true],
    ['Web Development', false],
  ]);
  assert.equal((await read(`/api/groups/${mine.items[0].id}/announcements`)).total, 2);
  assert.equal((await read('/api/groups')).total, 5);
  assert.equal((await read('/api/groups?availableOnly=true')).total, 4);
});
