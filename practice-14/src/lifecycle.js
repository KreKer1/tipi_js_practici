export function createShutdown({ server, pool, logger, timeoutMs = 10_000 }) {
  let pending;
  return function shutdown(signal) {
    if (pending) {
      return pending;
    }
    let timeout;
    const deadline = new Promise((_, reject) => {
      timeout = setTimeout(() => {
        server.closeAllConnections();
        reject(new Error('Таймаут остановки.'));
      }, timeoutMs);
    });
    const close = async () => {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
      await pool.end();
      logger.info('shutdown_complete', { signal });
    };
    pending = Promise.race([close(), deadline]).finally(() => clearTimeout(timeout));
    return pending;
  };
}
