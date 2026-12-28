import assert from 'node:assert/strict';
import { test } from 'node:test';
import { daysFromNow, groupInput, registerUser, startApp } from './helpers.js';

const errorCode = async (res) => (await res.json()).error.code;

async function setup(t, overrides) {
  const { request, db } = await startApp(t);
  const leader = await registerUser(request, 'ama');
  const other = await registerUser(request, 'kofi');
  const created = await request('POST', '/api/groups', { session: leader, body: groupInput(overrides) });
  const { group } = await created.json();
  const path = `/api/groups/${group.id}/members`;
  const join = (session, body) => request('POST', path, { session, body });
  const setMeetingTime = (meetsAt) => db.prepare('UPDATE study_groups SET meets_at = ?').run(meetsAt);
  return { request, leader, other, group, path, join, setMeetingTime };
}

test('a student can join a group', async (t) => {
  const { group, other, join } = await setup(t);
  const res = await join(other);
  assert.equal(res.status, 201);
  assert.deepEqual((await res.json()).group, { ...group, memberCount: 2, isMember: true, isLeader: false });
});

test('joining twice is refused, also for the leader', async (t) => {
  const { leader, other, join } = await setup(t);
  await join(other);
  for (const session of [leader, other]) {
    const res = await join(session);
    assert.equal(res.status, 409);
    assert.equal(await errorCode(res), 'ALREADY_MEMBER');
  }
});

test('simultaneous requests cannot overfill a group (INV-4)', async (t) => {
  const { request, leader, other, group, join } = await setup(t, { maxMembers: 2 });
  const responses = await Promise.all([join(other), join(await registerUser(request, 'esi'))]);
  assert.deepEqual(responses.map((res) => res.status).sort(), [201, 409]);
  assert.equal(await errorCode(responses.find((res) => res.status === 409)), 'GROUP_FULL');

  const view = await request('GET', `/api/groups/${group.id}`, { session: leader });
  assert.equal((await view.json()).group.memberCount, 2);
});

test('a group that has already met cannot be joined (INV-3)', async (t) => {
  const { other, join, setMeetingTime } = await setup(t);
  setMeetingTime(daysFromNow(-1));
  const res = await join(other);
  assert.equal(res.status, 409);
  assert.equal(await errorCode(res), 'GROUP_CLOSED');
});

test('join checks the session, CSRF token, group and input', async (t) => {
  const { request, leader, other, join } = await setup(t);
  assert.equal((await join()).status, 401);
  assert.equal(await errorCode(await join({ ...other, csrfToken: 'x' })), 'CSRF_INVALID');
  assert.equal(await errorCode(await join(other, { userId: leader.user.id })), 'VALIDATION_ERROR');
  assert.equal((await request('POST', '/api/groups/999/members', { session: other })).status, 404);
  assert.equal((await request('POST', '/api/groups/abc/members', { session: other })).status, 400);
});

test('a member can leave and join again', async (t) => {
  const { request, other, group, path, join } = await setup(t);
  await join(other);
  assert.equal((await request('DELETE', `${path}/me`, { session: other })).status, 204);

  const view = await request('GET', `/api/groups/${group.id}`, { session: other });
  assert.deepEqual((await view.json()).group, { ...group, isMember: false, isLeader: false });
  assert.equal((await join(other)).status, 201);
});

test('the leader cannot leave (INV-5)', async (t) => {
  const { request, leader, path } = await setup(t);
  const res = await request('DELETE', `${path}/me`, { session: leader });
  assert.equal(res.status, 409);
  assert.equal(await errorCode(res), 'LEADER_CANNOT_LEAVE');
});

test('leave checks the session, CSRF token, membership and group', async (t) => {
  const { request, other, path } = await setup(t);
  const leave = (session, url = `${path}/me`) => request('DELETE', url, { session });
  assert.equal((await leave()).status, 401);
  assert.equal(await errorCode(await leave({ ...other, csrfToken: 'x' })), 'CSRF_INVALID');
  assert.equal((await leave(other)).status, 404);
  assert.equal((await leave(other, '/api/groups/999/members/me')).status, 404);
  assert.equal((await leave(other, '/api/groups/abc/members/me')).status, 400);
});

test('members see the member list in joining order', async (t) => {
  const { request, leader, other, path, join } = await setup(t);
  await join(other);
  const res = await request('GET', path, { session: other });
  assert.equal(res.status, 200);

  const { items } = await res.json();
  assert.ok(items.every((member) => !Number.isNaN(Date.parse(member.joinedAt))));
  assert.deepEqual(
    items.map(({ joinedAt, ...member }) => member),
    [
      { id: leader.user.id, fullName: 'ama Test', isLeader: true },
      { id: other.user.id, fullName: 'kofi Test', isLeader: false },
    ],
  );
});

test('the member list is closed to non-members and former members (INV-8)', async (t) => {
  const { request, other, path, join } = await setup(t);
  const list = (session, url = path) => request('GET', url, { session });
  assert.equal((await list()).status, 401);
  assert.equal(await errorCode(await list(other)), 'FORBIDDEN');
  await join(other);
  await request('DELETE', `${path}/me`, { session: other });
  assert.equal((await list(other)).status, 403);
  assert.equal((await list(other, '/api/groups/999/members')).status, 404);
  assert.equal((await list(other, `${path}?limit=5`)).status, 400);
});
