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
