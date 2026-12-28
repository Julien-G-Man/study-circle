import { loadConfig } from '../config.js';
import { openDatabase } from '../db/connection.js';
import { migrate } from '../db/migrate.js';
import { createServices } from '../services.js';
import { createLogger } from '../shared/logger.js';
import { seedDemo } from './seed.js';

const logger = createLogger();
const { databasePath, demoPassword } = loadConfig();

if (demoPassword) {
  const db = openDatabase(databasePath);
  migrate(db);
  const added = await seedDemo(createServices(db), demoPassword);
  db.close();
  logger.info(added ? 'demo data added' : 'demo data already present');
} else {
  // Demo accounts share a published password, so they must never reach a real database.
  logger.error('demo data refused', { reason: 'DEMO_PASSWORD is not set' });
  process.exitCode = 1;
}
