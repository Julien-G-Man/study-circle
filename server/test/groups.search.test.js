import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysFromNow, groupInput, registerUser, startApp } from './helpers.js';

async function setup(t, groups) {
  const { request, db } = await startApp(t);
  const session = await registerUser(request, 'ama');
  for (const overrides of groups) {
    const res = await request('POST', '/api/groups', { session, body: groupInput(overrides) });
    assert.equal(res.status, 201);
  }
  const search = async (query = {}) => {
    const res = await request('GET', `/api/groups?${new URLSearchParams(query)}`, { session });
    return { status: res.status, ...(await res.json()) };
  };
  const topics = async (query) => (await search(query)).items.map((group) => group.topic);
  return { request, db, search, topics };
}

test('lists groups by meeting time, one page at a time', async (t) => {
  const { search, topics } = await setup(t, [
    { topic: 'third', meetsAt: daysFromNow(3) },
    { topic: 'first', meetsAt: daysFromNow(1) },
    { topic: 'second', meetsAt: daysFromNow(2) },
  ]);
  assert.deepEqual(await topics(), ['first', 'second', 'third']);

  const page = await search({ limit: 1, offset: 1 });
  assert.equal(page.items[0].topic, 'second');
  assert.deepEqual([page.total, page.limit, page.offset], [3, 1, 1]);
});

test('filters by text, course and location without regard to case', async (t) => {
  const { topics } = await setup(t, [
    { course: 'Databases', topic: 'Joins', location: 'Library' },
    { course: 'Networks', topic: 'Database replication', location: 'Room 5' },
  ]);
  assert.deepEqual((await topics({ q: 'DATABASE' })).sort(), ['Database replication', 'Joins']);
  assert.deepEqual(await topics({ course: 'database' }), ['Joins']);
  assert.deepEqual(await topics({ location: 'room' }), ['Database replication']);
  assert.deepEqual(await topics({ course: 'database', location: 'room' }), []);
});

test('wildcard characters are matched literally (SEC-13)', async (t) => {
  const { topics } = await setup(t, [{ topic: '100% ready' }, { topic: 'snake_case' }, { topic: 'back\\slash' }]);
  assert.deepEqual(await topics({ q: '%' }), ['100% ready']);
  assert.deepEqual(await topics({ q: '_' }), ['snake_case']);
  assert.deepEqual(await topics({ q: '\\' }), ['back\\slash']);
});

test('filters by UTC day from its first to its last instant', async (t) => {
  const day = daysFromNow(5).slice(0, 10);
  const nextDay = daysFromNow(6).slice(0, 10);
  const { topics } = await setup(t, [
    { topic: 'start', meetsAt: `${day}T00:00:00Z` },
    { topic: 'end', meetsAt: `${day}T23:59:59.999Z` },
    { topic: 'next', meetsAt: `${nextDay}T00:00:00Z` },
  ]);
  assert.deepEqual(await topics({ date: day }), ['start', 'end']);
});

test('hides past groups unless asked (INV-9)', async (t) => {
  const { db, topics } = await setup(t, [{ topic: 'past' }, { topic: 'future' }]);
  db.prepare("UPDATE study_groups SET meets_at = ? WHERE topic = 'past'").run(daysFromNow(-1));
  assert.deepEqual(await topics(), ['future']);
  assert.deepEqual(await topics({ includePast: true }), ['past', 'future']);
});

test('availableOnly hides full groups and corrects the total', async (t) => {
  const { request, db, search } = await setup(t, [{ topic: 'full', maxMembers: 2 }, { topic: 'open' }]);
  const other = await registerUser(request, 'kofi');
  db.prepare("INSERT INTO group_members SELECT id, ?, created_at FROM study_groups WHERE topic = 'full'").run(
    other.user.id,
  );

  assert.equal((await search()).total, 2);
  const result = await search({ availableOnly: true });
  assert.equal(result.total, 1);
  assert.equal(result.items[0].topic, 'open');
});

test('rejects invalid queries and visitors without a session', async (t) => {
  const { request, search } = await setup(t, []);
  for (const query of [{ date: '2027-02-30' }, { limit: 51 }, { availableOnly: 'yes' }, { sort: 'topic' }]) {
    assert.equal((await search(query)).status, 400);
  }
  assert.equal((await request('GET', '/api/groups')).status, 401);
});
