import { createApp } from './app.js';
import { readConfig } from './config.js';
import { createPool } from './db.js';
import { createPostgresStore } from './store.js';
import { createLogger } from './logger.js';
import { createShutdown } from './lifecycle.js';
import { once } from 'node:events';

let pool;
let logger = createLogger();
try {
  const config = readConfig();
  logger = createLogger({ level: config.logLevel });
  pool = createPool(config.connectionString, logger);
  const store = createPostgresStore(pool);
  if (!(await store.ping())) {
    throw new Error('База недоступна.');
  }
  const app = createApp({
    store,
    enableDebugReset: config.enableDebugReset,
    logger,
    releaseVersion: config.releaseVersion,
  });
  const server = app.listen(config.port, config.host);
  await once(server, 'listening');
  logger.info('server_started', {
    host: config.host,
    port: config.port,
    version: config.releaseVersion,
  });
  const shutdown = createShutdown({ server, pool, logger });
  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, () => {
      shutdown(signal).catch(() => {
        logger.error('shutdown_failed', { signal });
        process.exitCode = 1;
      });
    });
  }
} catch {
  logger.error('server_start_failed');
  if (pool) {
    await pool.end().catch(() => {});
  }
  process.exitCode = 1;
}
