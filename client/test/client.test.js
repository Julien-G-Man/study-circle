import assert from 'node:assert/strict';
import { afterEach, test } from 'node:test';
import { fieldErrors, onUnauthenticated, request, setCsrfToken } from '../src/api/client.js';
import { daysUntil, fromInputValue, toInputValue } from '../src/dates.js';
import { initialsOf } from '../src/labels.js';

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
  setCsrfToken(null);
  onUnauthenticated(() => {});
});

function respondWith(status, body) {
  const calls = [];
  globalThis.fetch = async (url, options) => {
    calls.push({ url, ...options });
    return new Response(body && JSON.stringify(body), { status });
  };
  return calls;
}

test('sends the CSRF token only with state changes', async () => {
  const calls = respondWith(200, {});
  setCsrfToken('token');
  await request('GET', '/groups');
  await request('POST', '/groups', { body: { topic: 'Joins' } });
  assert.equal(calls[0].headers['X-CSRF-Token'], undefined);
  assert.equal(calls[1].headers['X-CSRF-Token'], 'token');
  assert.equal(calls[1].body, '{"topic":"Joins"}');
});

test('leaves empty filters out and encodes the rest', async () => {
  const calls = respondWith(200, {});
  await request('GET', '/groups', { query: { course: 'C & D', date: '', q: undefined, offset: 0 } });
  assert.equal(calls[0].url, '/api/groups?course=C+%26+D&offset=0');
});

test('reports expired sessions, but not wrong credentials', async () => {
  let expired = 0;
  onUnauthenticated(() => (expired += 1));
  respondWith(401, { error: { code: 'INVALID_CREDENTIALS', message: 'Wrong' } });
  await assert.rejects(request('POST', '/auth/login'), { code: 'INVALID_CREDENTIALS' });
  assert.equal(expired, 0);
  respondWith(401, { error: { code: 'UNAUTHENTICATED', message: 'Log in' } });
  await assert.rejects(request('GET', '/auth/me'), { code: 'UNAUTHENTICATED' });
  assert.equal(expired, 1);
});

test('turns network failures and non-JSON replies into one error', async () => {
  globalThis.fetch = async () => {
    throw new TypeError('failed');
  };
  await assert.rejects(request('GET', '/groups'), { code: 'UNAVAILABLE' });
  globalThis.fetch = async () => new Response('Bad gateway', { status: 502 });
  await assert.rejects(request('GET', '/groups'), { code: 'UNAVAILABLE' });
});

test('maps validation details to fields', () => {
  assert.deepEqual(fieldErrors({ details: [{ field: 'email', message: 'Invalid' }] }), { email: 'Invalid' });
  assert.deepEqual(fieldErrors(null), {});
});

test('input values keep the same moment in any time zone', () => {
  const utc = '2027-03-10T23:30:00.000Z';
  assert.equal(fromInputValue(toInputValue(utc)), utc);
});

test('days are counted by the local calendar, not by 24 hours', () => {
  const lateToday = new Date(2027, 2, 13, 23, 0);
  assert.equal(daysUntil(new Date(2027, 2, 13, 23, 30).toISOString(), lateToday), 0);
  assert.equal(daysUntil(new Date(2027, 2, 14, 0, 30).toISOString(), lateToday), 1);
  // Clocks change on 14 March in New York, which makes that day 23 hours long.
  assert.equal(daysUntil(new Date(2027, 2, 15, 0, 30).toISOString(), lateToday), 2);
  assert.equal(daysUntil(new Date(2027, 2, 12, 9, 0).toISOString(), lateToday), -1);
});

test('names give at most two initials', () => {
  assert.equal(initialsOf('Database Systems'), 'DS');
  assert.equal(initialsOf('  final year project '), 'FP');
  assert.equal(initialsOf('jay'), 'J');
});
