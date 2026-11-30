# ПР11. Схема и запросы PostgreSQL

Используйте отдельную учебную базу PostgreSQL с поддержкой сравнения кириллицы без учёта регистра, например с ICU-локалью `ru-RU`.

```bash
psql -d tip_tasks -v ON_ERROR_STOP=1 -1 -f sql/01_schema.sql -f sql/02_seed.sql
psql -d tip_tasks -v ON_ERROR_STOP=1 -f sql/03_queries.sql
psql -d tip_tasks -v ON_ERROR_STOP=1 -f sql/04_variant.sql
psql -d tip_tasks -v ON_ERROR_STOP=1 -f checks/schema.check.sql
```

В последнем запросе `03_queries.sql` невыполненные задачи высокого приоритета сортируются по `created_at` и `id`. Вариант 2 выбирает завершённые задачи проекта.
