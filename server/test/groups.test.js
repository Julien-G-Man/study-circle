import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysFromNow, groupInput, registerUser, startApp } from './helpers.js';

const errorOf = async (res) => (await res.json()).error;

test('creating a group makes the caller leader and first member (INV-2)', async (t) => {
  const { request } = await startApp(t);
  const session = await registerUser(request, 'ama');
  const input = groupInput();
  const res = await request('POST', '/api/groups', { session, body: input });
  assert.equal(res.status, 201);

  const { group } = await res.json();
  const { id, createdAt, ...rest } = group;
  assert.ok(id && createdAt);
  assert.deepEqual(rest, {
    ...input,
    memberCount: 1,
    leader: { id: session.user.id, fullName: 'ama Test' },
    isMember: true,
    isLeader: true,
  });
});

test('create rejects invalid and unknown fields', async (t) => {
  const { request, db } = await startApp(t);
  const session = await registerUser(request, 'ama');
  const cases = {
    course: 'D',
    topic: ' ',
    location: 'x'.repeat(201),
    maxMembers: 1,
    leaderId: 9,
  };
  for (const [field, value] of Object.entries(cases)) {
    const error = await errorOf(await request('POST', '/api/groups', { session, body: groupInput({ [field]: value }) }));
    assert.equal(error.code, 'VALIDATION_ERROR');
    assert.equal(error.details[0].field, field);
  }
  for (const meetsAt of [daysFromNow(-1), daysFromNow(367), '2027-01-01T10:00:00+01:00', '2027-02-30T10:00:00Z']) {
    const error = await errorOf(await request('POST', '/api/groups', { session, body: groupInput({ meetsAt }) }));
    assert.equal(error.details[0].field, 'meetsAt');
  }
  assert.equal(db.prepare('SELECT count(*) FROM study_groups').pluck().get(), 0);
});

test('meeting times are stored with one precision', async (t) => {
  const { request } = await startApp(t);
  const session = await registerUser(request, 'ama');
  const meetsAt = `${daysFromNow(7).slice(0, 19)}Z`;
  const { group } = await (await request('POST', '/api/groups', { session, body: groupInput({ meetsAt }) })).json();
  assert.equal(group.meetsAt, meetsAt.replace('Z', '.000Z'));
});

test('any student can view a group, seen from their own position (INV-8)', async (t) => {
  const { request } = await startApp(t);
  const leader = await registerUser(request, 'ama');
  const other = await registerUser(request, 'kofi');
  const { group } = await (await request('POST', '/api/groups', { session: leader, body: groupInput() })).json();

  const res = await request('GET', `/api/groups/${group.id}`, { session: other });
  assert.deepEqual((await res.json()).group, { ...group, isMember: false, isLeader: false });
  assert.equal((await request('GET', '/api/groups/999', { session: other })).status, 404);
  assert.equal((await request('GET', '/api/groups/abc', { session: other })).status, 400);
});

test('groups need a session, and creating one needs a CSRF token', async (t) => {
  const { request } = await startApp(t);
  const session = await registerUser(request, 'ama');
  assert.equal((await request('GET', '/api/groups/1')).status, 401);
  assert.equal((await request('POST', '/api/groups', { body: groupInput() })).status, 401);
  const res = await request('POST', '/api/groups', { session: { ...session, csrfToken: 'x' }, body: groupInput() });
  assert.equal((await errorOf(res)).code, 'CSRF_INVALID');
});
