# ПР9. HTTP API на Express

В папке проекта выполните `npm ci`, затем `npm start`. API слушает порт 5505. Данные хранятся в памяти.

- `GET /api/tasks?completed=true` возвращает HTTP 200 и пять завершённых задач в массиве `data`.
- `POST /api/tasks` с JSON `{"title":"   ","priority":"high","categoryId":2}` возвращает HTTP 400, код `INVALID_TASK` и сообщение в `error.details.title`.
- Валидный POST создаёт задачу со статусом HTTP 201 и возвращает адрес новой записи в заголовке `Location`.

`npm test` запускает модульные и HTTP-проверки, включая валидацию POST.
