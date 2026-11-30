# Демонстрация ПР14

1. Запустить `docker compose up --build -d` в корне ПР14.
2. Показать список сервисов через `docker compose ps`.
3. Открыть `/health/live`, `/health/ready` и `/api/health`.
4. Показать запись `http_request` через `docker compose logs --tail=20 api`. Сопоставить заголовок `X-Request-Id` и поле `requestId` в журнале.
5. Завершить через `docker compose down`.
