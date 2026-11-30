import { ApiError } from './errors.js';
import { jsonBody } from './json-body.js';
import { requireTask } from './task-resource.js';
import { validateTaskInput } from './task-validation.js';

export function registerWriteRoutes(router, store) {
  const categories = () => new Set(store.listCategories().map(category => category.id));
  const missing = id => new ApiError(404, 'TASK_NOT_FOUND', 'Задача не найдена.', { id });

  router.post('/tasks', ...jsonBody, (req, res) => {
    const value = validateTaskInput(req.body, { categoryIds: categories() });
    const task = store.createTask(value);
    res.location('/api/tasks/' + task.id).status(201).json({ data: task });
  });

  // Частичное обновление существующей задачи.
  router.patch('/tasks/:id', requireTask(store), ...jsonBody, (req, res) => {
    const changes = validateTaskInput(req.body, { partial: true, categoryIds: categories() });
    const task = store.updateTask(req.task.id, changes);
    if (!task) throw missing(req.task.id);
    res.status(200).json({ data: task });
  });

  router.delete('/tasks/:id', requireTask(store), (req, res) => {
    if (!store.deleteTask(req.task.id)) throw missing(req.task.id);
    res.status(204).end();
  });
}
