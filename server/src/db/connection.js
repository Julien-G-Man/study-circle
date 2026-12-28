import Database from 'better-sqlite3';

const BUSY_TIMEOUT_MS = 5000;

export function openDatabase(filename) {
  const db = new Database(filename);
  db.pragma('foreign_keys = ON');
  db.pragma('journal_mode = WAL');
  db.pragma(`busy_timeout = ${BUSY_TIMEOUT_MS}`);
  return db;
}

export function pingDatabase(db) {
  db.prepare('SELECT 1').get();
}
