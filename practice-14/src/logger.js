import { randomUUID } from 'node:crypto';
import { performance } from 'node:perf_hooks';

const ranks = { debug: 0, info: 1, warn: 2, error: 3 };
const sensitiveKeys = new Set(['password', 'authorization', 'cookie', 'connectionstring']);

export function createLogger({
  level = 'info',
  output = process.stdout,
  clock = () => new Date(),
} = {}) {
  if (!Object.hasOwn(ranks, level)) {
    throw new TypeError('Некорректный уровень журнала.');
  }
  function write(severity, event, fields) {
    if (ranks[severity] < ranks[level]) {
      return;
    }
    const record = { ...fields, timestamp: clock().toISOString(), level: severity, event };
    const line = JSON.stringify(record, (key, value) =>
      sensitiveKeys.has(key.toLowerCase()) ? '[REDACTED]' : value,
    );
    output.write(line + '\n');
  }
  return {
    debug: (event, fields) => write('debug', event, fields),
    info: (event, fields) => write('info', event, fields),
    warn: (event, fields) => write('warn', event, fields),
    error: (event, fields) => write('error', event, fields),
  };
}

export function requestLogger({
  logger,
  createRequestId = randomUUID,
  clock = () => performance.now(),
}) {
  return (req, res, next) => {
    const requestId = createRequestId();
    const started = clock();
    const { method, path } = req;
    res.set('X-Request-Id', requestId);
    res.once('finish', () => {
      logger.info('http_request', {
        requestId,
        method,
        path,
        status: res.statusCode,
        durationMs: Number((clock() - started).toFixed(2)),
      });
    });
    next();
  };
}
