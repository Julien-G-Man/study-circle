import assert from 'node:assert/strict';
import { test } from 'node:test';
import { groupInput, registerUser, startApp } from './helpers.js';

const errorCode = async (res) => (await res.json()).error.code;

async function setup(t) {
  const { request } = await startApp(t);
  const leader = await registerUser(request, 'ama');
  const member = await registerUser(request, 'kofi');
  const outsider = await registerUser(request, 'esi');
  const createGroup = async () => {
    const res = await request('POST', '/api/groups', { session: leader, body: groupInput() });
    return (await res.json()).group;
  };
  const group = await createGroup();
  await request('POST', `/api/groups/${group.id}/members`, { session: member });

  const path = `/api/groups/${group.id}/announcements`;
  const post = (session, body = { body: 'Bring your notes' }, url = path) =>
    request('POST', url, { session, body });
  return { request, leader, member, outsider, group, createGroup, path, post };
}

test('the leader can post an announcement as plain text (SEC-18)', async (t) => {
  const { leader, group, post } = await setup(t);
  const res = await post(leader, { body: ' <b>Room 5</b> at 2 ' });
  assert.equal(res.status, 201);

  const { announcement } = await res.json();
  const { id, createdAt, ...rest } = announcement;
  assert.ok(id && createdAt);
  assert.deepEqual(rest, {
    groupId: group.id,
    author: { id: leader.user.id, fullName: 'ama Test' },
    body: '<b>Room 5</b> at 2',
  });
});

test('only the leader can post (INV-6)', async (t) => {
  const { leader, member, outsider, post } = await setup(t);
  assert.equal((await post()).status, 401);
  assert.equal(await errorCode(await post({ ...leader, csrfToken: 'x' })), 'CSRF_INVALID');
  for (const session of [member, outsider]) assert.equal(await errorCode(await post(session)), 'FORBIDDEN');
});

test('post rejects invalid input and unknown groups', async (t) => {
  const { leader, post } = await setup(t);
  for (const body of [{}, { body: '  ' }, { body: 'x'.repeat(2001) }, { body: 'Hi', authorId: 2 }]) {
    assert.equal(await errorCode(await post(leader, body)), 'VALIDATION_ERROR');
  }
  assert.equal((await post(leader, undefined, '/api/groups/999/announcements')).status, 404);
  assert.equal((await post(leader, undefined, '/api/groups/abc/announcements')).status, 400);
});

test('members read announcements newest first, one page at a time', async (t) => {
  const { request, leader, member, createGroup, path, post } = await setup(t);
  for (const body of ['first', 'second', 'third']) await post(leader, { body });
  const otherGroup = await createGroup();
  await post(leader, { body: 'elsewhere' }, `/api/groups/${otherGroup.id}/announcements`);

  const read = async (query = '') => (await request('GET', `${path}${query}`, { session: member })).json();
  assert.deepEqual((await read()).items.map((item) => item.body), ['third', 'second', 'first']);
  const page = await read('?limit=1&offset=1');
  assert.equal(page.items[0].body, 'second');
  assert.deepEqual([page.total, page.limit, page.offset], [3, 1, 1]);
});

test('non-members cannot read announcements (INV-8)', async (t) => {
  const { request, member, outsider, group, path } = await setup(t);
  const read = (session, url = path) => request('GET', url, { session });
  assert.equal((await read()).status, 401);
  assert.equal(await errorCode(await read(outsider)), 'FORBIDDEN');
  assert.equal((await read(member, '/api/groups/999/announcements')).status, 404);
  assert.equal((await read(member, `${path}?limit=0`)).status, 400);

  await request('DELETE', `/api/groups/${group.id}/members/me`, { session: member });
  assert.equal((await read(member)).status, 403);
});

test('the leader can delete an announcement', async (t) => {
  const { request, leader, member, createGroup, path, post } = await setup(t);
  const { announcement } = await (await post(leader)).json();
  const url = `${path}/${announcement.id}`;
  const remove = (session, target = url) => request('DELETE', target, { session });

  assert.equal((await remove()).status, 401);
  assert.equal(await errorCode(await remove({ ...leader, csrfToken: 'x' })), 'CSRF_INVALID');
  assert.equal(await errorCode(await remove(member)), 'FORBIDDEN');
  assert.equal((await remove(leader, `${path}/abc`)).status, 400);

  const otherGroup = await createGroup();
  const wrongGroupUrl = `/api/groups/${otherGroup.id}/announcements/${announcement.id}`;
  assert.equal((await remove(leader, wrongGroupUrl)).status, 404);

  assert.equal((await remove(leader)).status, 204);
  assert.equal((await remove(leader)).status, 404);
  const list = await request('GET', path, { session: member });
  assert.equal((await list.json()).total, 0);
});
