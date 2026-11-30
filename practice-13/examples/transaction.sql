-- Изолированная учебная база ПР13. PostgreSQL CLI (psql).
BEGIN;
INSERT INTO public.tasks (title, priority, category_id)
VALUES ('Проверка атомарности КР5', 'high', 2);

-- CHECK tasks_priority_valid: допустимы только low, medium и high.
\set ON_ERROR_STOP off
INSERT INTO public.tasks (title, priority, category_id)
VALUES ('Ошибочная вторая операция КР5', 'invalid', 2);
\set ON_ERROR_STOP on
ROLLBACK;

SELECT count(*) AS persisted_rows
FROM public.tasks
WHERE title IN ('Проверка атомарности КР5', 'Ошибочная вторая операция КР5');
