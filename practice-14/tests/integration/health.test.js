import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { request, startServer } from '../support/http.js';

async function getHealth(t, path, ping) {
  const server = await startServer(createApp({ store: { ping }, releaseVersion: '1.0.0' }));
  t.after(() => server.close());
  return request(server.origin, path);
}

test('liveness работает без PostgreSQL', async (t) => {
  let called = false;
  const { response, body } = await getHealth(t, '/health/live', () => {
    called = true;
    throw new Error('База недоступна');
  });
  assert.equal(response.status, 200);
  assert.deepEqual(body, { status: 'ok' });
  assert.equal(called, false);
});

test('readiness подтверждает доступность базы и версию', async (t) => {
  const { response, body } = await getHealth(t, '/health/ready', async () => true);
  assert.equal(response.status, 200);
  assert.deepEqual(body, { status: 'ready', version: '1.0.0' });
});

test('readiness при отказе базы скрывает подробности', async (t) => {
  const { response, body } = await getHealth(t, '/health/ready', async () => {
    throw new Error('Сведения драйвера');
  });
  assert.equal(response.status, 503);
  assert.deepEqual(body, { status: 'not_ready', version: '1.0.0' });
});
