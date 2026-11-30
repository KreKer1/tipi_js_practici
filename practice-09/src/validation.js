import { ApiError } from './errors.js';

const priorities = ['low', 'medium', 'high'];

export function parsePositiveId(raw) {
  const id = Number(raw);
  return typeof raw === 'string' && /^[1-9][0-9]*$/.test(raw) && Number.isSafeInteger(id) ? id : null;
}

export function parseFilters(searchParams) {
  const filters = { completed: null, priority: null, categoryId: null, q: '' };
  const invalid = key => new ApiError(400, 'INVALID_QUERY', 'Некорректный параметр запроса.', { parameter: key });
  for (const key of new Set(searchParams.keys())) {
    if (!Object.hasOwn(filters, key) || searchParams.getAll(key).length !== 1) throw invalid(key);
  }
  const completed = searchParams.get('completed');
  if (completed !== null) {
    if (completed !== 'true' && completed !== 'false') throw invalid('completed');
    filters.completed = completed === 'true';
  }
  const priority = searchParams.get('priority');
  if (priority !== null && !priorities.includes(priority)) throw invalid('priority');
  filters.priority = priority;

  const category = searchParams.get('categoryId');
  if (category !== null) {
    filters.categoryId = parsePositiveId(category);
    if (filters.categoryId === null) throw invalid('categoryId');
  }
  filters.q = (searchParams.get('q') ?? '').trim();
  if (filters.q.length > 100) throw invalid('q');
  return filters;
}

export function validateTaskDraft(draft, categories) {
  const title = typeof draft?.title === 'string' ? draft.title.trim() : '';
  const errors = {};
  if (!title || title.length > 100) errors.title = 'Введите название от 1 до 100 символов.';
  if (!priorities.includes(draft?.priority)) errors.priority = 'Укажите low, medium или high.';
  if (!categories.some(category => category.id === draft?.categoryId)) {
    errors.categoryId = 'Укажите id существующей категории.';
  }
  if (Object.keys(errors).length) {
    throw new ApiError(400, 'INVALID_TASK', 'Некорректные поля задачи.', errors);
  }
  return { title, priority: draft.priority, categoryId: draft.categoryId };
}
