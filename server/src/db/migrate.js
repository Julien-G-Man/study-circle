import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const defaultDirectory = path.join(path.dirname(fileURLToPath(import.meta.url)), 'migrations');

export function migrate(db, directory = defaultDirectory) {
  db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)');

  const applied = new Set(db.prepare('SELECT name FROM schema_migrations').pluck().all());
  const pending = fs
    .readdirSync(directory)
    .filter((name) => /^\d{4}_.+\.sql$/.test(name) && !applied.has(name))
    .sort();
  const record = db.prepare('INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)');

  // One transaction per file, so a failed migration leaves no partial schema behind.
  const apply = db.transaction((name) => {
    db.exec(fs.readFileSync(path.join(directory, name), 'utf8'));
    record.run(name, new Date().toISOString());
  });
  pending.forEach((name) => apply(name));
  return pending;
}
