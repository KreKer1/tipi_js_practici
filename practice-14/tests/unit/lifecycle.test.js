import assert from 'node:assert/strict';
import test from 'node:test';
import { createShutdown } from '../../src/lifecycle.js';

function setup({ server } = {}) {
  const calls = [];
  const shutdown = createShutdown({
    server: server ?? {
      close: (done) => {
        calls.push('close');
        done();
      },
    },
    pool: {
      end: async () => {
        calls.push('pool');
      },
    },
    logger: { info: (event) => calls.push(event) },
    timeoutMs: 50,
  });
  return { calls, shutdown };
}

test('shutdown закрывает сервер и пул, затем пишет лог', async () => {
  const { calls, shutdown } = setup();
  await shutdown('SIGTERM');
  assert.deepEqual(calls, ['close', 'pool', 'shutdown_complete']);
});

test('повторный shutdown использует один promise', async () => {
  const { calls, shutdown } = setup();
  const pending = shutdown('SIGTERM');
  assert.equal(shutdown('SIGINT'), pending);
  await pending;
  assert.equal(calls.filter((call) => call === 'close').length, 1);
});

test('shutdown ограничен таймаутом', async () => {
  let forced = false;
  const { shutdown } = setup({
    server: {
      close() {},
      closeAllConnections() {
        forced = true;
      },
    },
  });
  await assert.rejects(shutdown('SIGTERM'), /Таймаут/);
  assert.ok(forced);
});
