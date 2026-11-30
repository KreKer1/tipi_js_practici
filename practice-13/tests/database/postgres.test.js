import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../../src/app.js';
import { request, startServer } from '../support/http.js';
import { createPool } from '../../src/db.js';
import { createPostgresStore } from '../../src/store.js';

test('CRUD работает на отдельной учебной базе PostgreSQL', async () => {
  const connectionString = process.env.DATABASE_URL?.trim();
  assert.ok(connectionString, 'Для test:db требуется локальный DATABASE_URL.');

  const pool = createPool(connectionString);
  const store = createPostgresStore(pool);
  try {
    assert.equal(await store.ping(), true);
    await store.reset();
    assert.equal((await store.listTasks()).length, 12);

    const created = await store.createTask({
      title: 'Проверка качества',
      priority: 'high',
      categoryId: 2,
    });
    assert.ok(created.id > 34);
    assert.deepEqual(await store.getTask(created.id), created);

    const updated = await store.updateTask(created.id, { completed: true });
    assert.equal(updated.completed, true);
    assert.equal(await store.deleteTask(created.id), true);
    assert.equal(await store.getTask(created.id), null);
  } finally {
    try {
      await store.reset();
    } finally {
      await pool.end();
    }
  }
});

test('HTTP PATCH меняет строку в PostgreSQL', async () => {
  const connectionString = process.env.DATABASE_URL?.trim();
  assert.ok(connectionString, 'Требуется DATABASE_URL тестовой базы.');
  const pool = createPool(connectionString);
  const store = createPostgresStore(pool);
  let server;
  try {
    await store.reset();
    server = await startServer(createApp({ store }));
    const { response, body } = await request(server.origin, '/api/tasks/4', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ completed: true }),
    });
    assert.equal(response.status, 200);
    assert.equal(body.data.completed, true);
    const result = await pool.query('SELECT completed FROM public.tasks WHERE id = $1', [4]);
    assert.deepEqual(result.rows, [{ completed: true }]);
  } finally {
    try {
      await server?.close();
      await store.reset();
    } finally {
      await pool.end();
    }
  }
});
