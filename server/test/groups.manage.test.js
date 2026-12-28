import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysFromNow, groupInput, registerUser, startApp } from './helpers.js';

const errorCode = async (res) => (await res.json()).error.code;

async function setup(t) {
  const { request, db } = await startApp(t);
  const leader = await registerUser(request, 'ama');
  const other = await registerUser(request, 'kofi');
  const created = await request('POST', '/api/groups', { session: leader, body: groupInput() });
  const { group } = await created.json();
  const addMember = (session) =>
    db.prepare('INSERT INTO group_members VALUES (?, ?, ?)').run(group.id, session.user.id, daysFromNow(0));
  const setMeetingTime = (meetsAt) => db.prepare('UPDATE study_groups SET meets_at = ?').run(meetsAt);
  const patch = (body, session = leader, id = group.id) => request('PATCH', `/api/groups/${id}`, { session, body });
  return { request, db, leader, other, group, addMember, setMeetingTime, patch };
}

test('the leader can change some fields and keep the rest', async (t) => {
  const { group, patch } = await setup(t);
  const changes = { location: 'Library', meetsAt: daysFromNow(9) };
  const res = await patch(changes);
  assert.equal(res.status, 200);
  assert.deepEqual((await res.json()).group, { ...group, ...changes });
});

test('only the leader can edit, even among members (INV-6)', async (t) => {
  const { request, other, group, addMember, patch } = await setup(t);
  addMember(other);
  const res = await patch({ topic: 'Changed' }, other);
  assert.equal(res.status, 403);
  assert.equal(await errorCode(res), 'FORBIDDEN');
  assert.equal((await patch({ topic: 'Changed' }, undefined, 999)).status, 404);
  assert.equal((await request('PATCH', `/api/groups/${group.id}`, { body: { topic: 'Changed' } })).status, 401);
});

test('edit rejects empty, unknown and invalid changes', async (t) => {
  const { patch } = await setup(t);
  for (const body of [{}, { leaderId: 2 }, { topic: 'x' }, { maxMembers: 101 }, { course: null }]) {
    const res = await patch(body);
    assert.equal(res.status, 400);
    assert.equal(await errorCode(res), 'VALIDATION_ERROR');
  }
});

test('the member limit cannot drop below the member count (INV-7)', async (t) => {
  const { request, other, addMember, patch } = await setup(t);
  addMember(other);
  addMember(await registerUser(request, 'esi'));
  assert.equal(await errorCode(await patch({ maxMembers: 2 })), 'CAPACITY_BELOW_MEMBERS');
  assert.equal((await patch({ maxMembers: 3 })).status, 200);
});

test('a past group can be corrected but no meeting can move into the past', async (t) => {
  const { patch, setMeetingTime } = await setup(t);
  assert.equal(await errorCode(await patch({ meetsAt: daysFromNow(-1) })), 'VALIDATION_ERROR');

  const past = daysFromNow(-2);
  setMeetingTime(past);
  assert.equal((await patch({ location: 'Library' })).status, 200);
  assert.equal((await patch({ location: 'Room 1', meetsAt: past })).status, 200);
  assert.equal((await patch({ meetsAt: daysFromNow(-1) })).status, 400);
  assert.equal((await patch({ meetsAt: daysFromNow(1) })).status, 200);
});

test('the leader can delete a group with its memberships and announcements (INV-10)', async (t) => {
  const { request, db, leader, other, group, addMember } = await setup(t);
  addMember(other);
  db.prepare('INSERT INTO announcements (group_id, author_id, body, created_at) VALUES (?, ?, ?, ?)').run(
    group.id,
    leader.user.id,
    'Hello',
    daysFromNow(0),
  );
  const remove = (session) => request('DELETE', `/api/groups/${group.id}`, { session });

  assert.equal((await remove()).status, 401);
  assert.equal(await errorCode(await remove(other)), 'FORBIDDEN');
  assert.equal(await errorCode(await remove({ ...leader, csrfToken: 'x' })), 'CSRF_INVALID');
  assert.equal((await remove(leader)).status, 204);
  assert.equal((await remove(leader)).status, 404);
  assert.equal((await request('DELETE', '/api/groups/abc', { session: leader })).status, 400);
  assert.equal(db.prepare('SELECT count(*) FROM group_members').pluck().get(), 0);
  assert.equal(db.prepare('SELECT count(*) FROM announcements').pluck().get(), 0);
});
