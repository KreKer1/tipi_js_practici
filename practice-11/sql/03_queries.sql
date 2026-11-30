-- Q1: задачи с названием категории.
SELECT t.id, t.title, t.completed, t.priority, c.name AS category_name
FROM public.tasks AS t JOIN public.categories AS c ON c.id = t.category_id
ORDER BY t.id;

-- Q2: невыполненные задачи высокого приоритета в категории 2.
SELECT id, title, completed, priority, created_at
FROM public.tasks
WHERE completed = false AND priority = 'high' AND category_id = 2
ORDER BY created_at, id;

-- Q3: поиск в названии без учёта регистра.
SELECT id, title FROM public.tasks WHERE title ILIKE '%ПРОВЕР%' ORDER BY id;

-- Q4: число задач каждой категории.
SELECT c.id, c.name, count(t.id) AS total
FROM public.categories AS c LEFT JOIN public.tasks AS t ON t.category_id = c.id
GROUP BY c.id, c.name ORDER BY c.id;

-- Q5: число выполненных и невыполненных.
SELECT c.id, c.name,
       count(t.id) FILTER (WHERE t.completed) AS completed,
       count(t.id) FILTER (WHERE NOT t.completed) AS active
FROM public.categories AS c LEFT JOIN public.tasks AS t ON t.category_id = c.id
GROUP BY c.id, c.name ORDER BY c.id;

-- Q6: категории с четырьмя и более задачами.
SELECT c.id, c.name, count(t.id) AS total
FROM public.categories AS c JOIN public.tasks AS t ON t.category_id = c.id
GROUP BY c.id, c.name HAVING count(t.id) >= 4 ORDER BY c.id;

-- Q7: задача 4 в формате API.
SELECT id, title, completed, priority, category_id AS "categoryId"
FROM public.tasks WHERE id = 4 ORDER BY id;

-- КР4: все невыполненные задачи высокого приоритета.
SELECT id, title, completed, priority, created_at
FROM public.tasks
WHERE completed = false AND priority = 'high'
ORDER BY created_at, id;
