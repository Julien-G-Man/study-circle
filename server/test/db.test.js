import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { openDatabase } from '../src/db/connection.js';
import { migrate } from '../src/db/migrate.js';

const NOW = '2026-01-01T00:00:00.000Z';

function insertUser(db, email) {
  return db
    .prepare('INSERT INTO users (full_name, email, password_hash, created_at) VALUES (?, ?, ?, ?)')
    .run('Test User', email, 'hash', NOW).lastInsertRowid;
}

function insertGroup(db, leaderId, maxMembers = 5) {
  return db
    .prepare(
      `INSERT INTO study_groups (course, topic, meets_at, location, max_members, leader_id, created_at, updated_at)
       VALUES ('Course', 'Topic', ?, 'Room', ?, ?, ?, ?)`,
    )
    .run(NOW, maxMembers, leaderId, NOW, NOW).lastInsertRowid;
}

test('migrations run once', () => {
  const db = openDatabase(':memory:');
  assert.deepEqual(migrate(db), ['0001_initial_schema.sql']);
  assert.deepEqual(migrate(db), []);
});

test('a failed migration is rolled back and not recorded', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'studycircle-'));
  t.after(() => fs.rmSync(directory, { recursive: true }));
  fs.writeFileSync(path.join(directory, '0001_bad.sql'), 'CREATE TABLE a (id INTEGER); INVALID SQL;');

  const db = openDatabase(':memory:');
  assert.throws(() => migrate(db, directory));
  assert.equal(db.prepare("SELECT count(*) FROM sqlite_master WHERE name = 'a'").pluck().get(), 0);
  assert.equal(db.prepare('SELECT count(*) FROM schema_migrations').pluck().get(), 0);
});

test('emails are unique regardless of case (INV-1)', () => {
  const db = openDatabase(':memory:');
  migrate(db);
  insertUser(db, 'a@example.com');
  assert.throws(() => insertUser(db, 'A@EXAMPLE.COM'), { code: 'SQLITE_CONSTRAINT_UNIQUE' });
});

test('foreign keys and the capacity check are enforced', () => {
  const db = openDatabase(':memory:');
  migrate(db);
  assert.throws(() => insertGroup(db, 999), { code: 'SQLITE_CONSTRAINT_FOREIGNKEY' });
  const userId = insertUser(db, 'a@example.com');
  assert.throws(() => insertGroup(db, userId, 1), { code: 'SQLITE_CONSTRAINT_CHECK' });
});

test('deleting a group removes its memberships and announcements (INV-10)', () => {
  const db = openDatabase(':memory:');
  migrate(db);
  const userId = insertUser(db, 'a@example.com');
  const groupId = insertGroup(db, userId);
  db.prepare('INSERT INTO group_members VALUES (?, ?, ?)').run(groupId, userId, NOW);
  db.prepare('INSERT INTO announcements (group_id, author_id, body, created_at) VALUES (?, ?, ?, ?)').run(
    groupId,
    userId,
    'Hello',
    NOW,
  );

  db.prepare('DELETE FROM study_groups WHERE id = ?').run(groupId);
  assert.equal(db.prepare('SELECT count(*) FROM group_members').pluck().get(), 0);
  assert.equal(db.prepare('SELECT count(*) FROM announcements').pluck().get(), 0);
});
