-- Вариант 2: выполненные задачи проекта.
SELECT t.id, t.title, t.completed, c.name AS category_name
FROM public.tasks AS t JOIN public.categories AS c ON c.id = t.category_id
WHERE t.completed = true AND c.name = 'Проект'
ORDER BY t.id;
