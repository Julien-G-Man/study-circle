import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysFromNow, groupInput, registerUser, startApp } from './helpers.js';

test('lists only the groups the student belongs to, soonest first', async (t) => {
  const { request, db } = await startApp(t);
  const ama = await registerUser(request, 'ama');
  const kofi = await registerUser(request, 'kofi');
  const create = async (session, topic, days) => {
    const body = groupInput({ topic, meetsAt: daysFromNow(days) });
    return (await (await request('POST', '/api/groups', { session, body })).json()).group;
  };
  const list = async (session, query = '') =>
    (await request('GET', `/api/me/groups${query}`, { session })).json();
  const topics = async (...args) => (await list(...args)).items.map((group) => group.topic);

  await create(ama, 'later', 3);
  const past = await create(ama, 'past', 1);
  const joined = await create(kofi, 'joined', 2);
  await create(kofi, 'unrelated', 1);
  db.prepare('INSERT INTO group_members VALUES (?, ?, ?)').run(joined.id, ama.user.id, daysFromNow(0));
  db.prepare('UPDATE study_groups SET meets_at = ? WHERE id = ?').run(daysFromNow(-1), past.id);

  assert.deepEqual(await topics(ama), ['joined', 'later']);
  assert.deepEqual(await topics(ama, '?upcoming=false'), ['past', 'joined', 'later']);

  const page = await list(ama, '?limit=1&offset=1');
  assert.deepEqual([page.items.length, page.total, page.limit, page.offset], [1, 2, 1, 1]);
  const { items } = await list(ama);
  assert.deepEqual(items.map(({ isMember, isLeader, memberCount }) => [isMember, isLeader, memberCount]), [
    [true, false, 2],
    [true, true, 1],
  ]);
});

test('the dashboard list needs a session and a valid query', async (t) => {
  const { request } = await startApp(t);
  const session = await registerUser(request, 'ama');
  assert.equal((await request('GET', '/api/me/groups')).status, 401);
  for (const query of ['upcoming=maybe', 'limit=0', 'userId=2']) {
    assert.equal((await request('GET', `/api/me/groups?${query}`, { session })).status, 400);
  }
});
