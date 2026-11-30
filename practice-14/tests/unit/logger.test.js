import assert from 'node:assert/strict';
import test from 'node:test';
import { once, EventEmitter } from 'node:events';
import { createLogger, requestLogger } from '../../src/logger.js';

function capture(options) {
  const lines = [];
  const logger = createLogger({ ...options, output: { write: (line) => lines.push(line) } });
  return { logger, lines };
}

test('logger записывает JSON с обязательными полями', () => {
  const { logger, lines } = capture({ clock: () => new Date(0) });
  logger.info('test', { value: 2 });
  assert.ok(lines[0].endsWith('\n'));
  assert.deepEqual(JSON.parse(lines[0]), {
    value: 2,
    timestamp: new Date(0).toISOString(),
    level: 'info',
    event: 'test',
  });
});

test('logger пропускает события ниже настроенного уровня', () => {
  const { logger, lines } = capture({ level: 'warn' });
  logger.info('hidden');
  logger.warn('visible');
  assert.deepEqual(
    lines.map((line) => JSON.parse(line).event),
    ['visible'],
  );
});

test('logger скрывает чувствительные поля и вложенные значения', () => {
  const { logger, lines } = capture();
  logger.info('test', {
    Authorization: 'example',
    nested: { password: 'value', Cookie: 'value', connectionString: 'value' },
  });
  const record = JSON.parse(lines[0]);
  assert.equal(record.Authorization, '[REDACTED]');
  assert.deepEqual(record.nested, {
    password: '[REDACTED]',
    Cookie: '[REDACTED]',
    connectionString: '[REDACTED]',
  });
});

test('requestLogger фиксирует id, метод, путь, статус и время', async () => {
  const { logger, lines } = capture();
  const response = new EventEmitter();
  response.statusCode = 200;
  response.set = (name, value) => assert.deepEqual([name, value], ['X-Request-Id', 'request-1']);
  const times = [10, 14.2];
  const middleware = requestLogger({
    logger,
    createRequestId: () => 'request-1',
    clock: () => times.shift(),
  });
  middleware({ method: 'GET', path: '/api/health' }, response, () => {});
  const finished = once(response, 'finish');
  response.emit('finish');
  await finished;
  const { timestamp, level, event, ...fields } = JSON.parse(lines[0]);
  assert.ok(timestamp);
  assert.equal(level, 'info');
  assert.equal(event, 'http_request');
  assert.deepEqual(fields, {
    requestId: 'request-1',
    method: 'GET',
    path: '/api/health',
    status: 200,
    durationMs: 4.2,
  });
});
