import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { loadConfig } from './config.js';
import { openDatabase } from './db/connection.js';
import { migrate } from './db/migrate.js';
import { createLogger } from './shared/logger.js';

const logger = createLogger();
const clientBuild = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');

try {
  const config = loadConfig();
  const db = openDatabase(config.databasePath);
  const applied = migrate(db);
  if (applied.length > 0) logger.info('migrations applied', { applied });

  // In development, Vite serves the client.
  const clientDirectory = config.isProduction ? clientBuild : null;
  const server = createApp({ db, logger, config, clientDirectory }).listen(config.port);
  server.on('listening', () => logger.info('server started', { port: config.port }));
  server.on('error', exitWithError);

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      server.close(() => db.close());
      server.closeIdleConnections();
    });
  }
} catch (err) {
  exitWithError(err);
}

function exitWithError(err) {
  logger.error('server failed to start', { reason: err.message });
  process.exit(1);
}
