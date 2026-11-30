import assert from 'node:assert/strict';
import test from 'node:test';
import { readConfig } from '../../src/config.js';

const db = { DATABASE_URL: 'postgresql://example' };

test('API_HOST читается и проверяется', () => {
  assert.equal(readConfig({ ...db, API_HOST: '0.0.0.0' }).host, '0.0.0.0');
  assert.throws(() => readConfig({ ...db, API_HOST: ' ' }), /API_HOST/);
});

test('значения окружения по умолчанию', () => {
  const { environment, logLevel, releaseVersion } = readConfig(db);
  assert.deepEqual(
    { environment, logLevel, releaseVersion },
    {
      environment: 'development',
      logLevel: 'info',
      releaseVersion: '0.0.0-local',
    },
  );
});

test('неподдерживаемые значения отклоняются', () => {
  for (const field of ['NODE_ENV', 'LOG_LEVEL', 'RELEASE_VERSION']) {
    assert.throws(() => readConfig({ ...db, [field]: 'bad value' }), new RegExp(field));
  }
});

test('сброс запрещён в production', () => {
  assert.throws(
    () => readConfig({ ...db, NODE_ENV: 'production', ENABLE_DEBUG_RESET: 'true' }),
    /production/,
  );
});
