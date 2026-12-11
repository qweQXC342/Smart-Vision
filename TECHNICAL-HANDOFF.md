# Technical handoff

## Что существует сейчас

Проект — статическая клиентская демонстрация на HTML, CSS и JavaScript без сборщика и backend. Логика находится в `site/app.js`. Проверяются MIME-типы `image/jpeg`, `image/png`, `image/webp` и размер файла не более 10 МБ. Для предпросмотра используется `URL.createObjectURL()`. Кнопка распознавания показывает loading-state и через `setTimeout` выводит текст-заглушку.

## Предлагаемая архитектура следующего этапа

```text
Browser (site/)
    | POST /api/analyze (multipart/form-data, image)
    v
Node.js backend
    | validate file / size / MIME
    | call multimodal provider using server-side secret
    v
DeepSeek API (or another selected vision-capable provider)
    | structured model response
    v
Node.js: normalize + validate response
    | JSON
    v
Browser: render result or error
```

Проверьте перед реализацией, что выбранная модель и текущий тариф API действительно поддерживают передачу изображений. Не считать поддержку vision гарантированной только по названию провайдера.

## Предлагаемый endpoint

`POST /api/analyze` — multipart/form-data, поле `image`. Успешный ответ (предлагаемый контракт):

```json
{
  "success": true,
  "result": {
    "title": "Название или предположение об объекте",
    "description": "Краткое описание на русском языке",
    "confidence": null
  }
}
```

Ошибочный ответ (предлагаемый контракт):

```json
{ "success": false, "error": { "code": "UNSUPPORTED_FILE", "message": "Выберите JPG, PNG или WEBP." } }
```

`confidence` следует возвращать только если провайдер предоставляет осмысленную оценку и команда понимает её значение. Не придумывать процент уверенности на основании свободного текста модели.

## Серверная обработка

- Повторно проверять MIME, фактический тип файла, размер и допустимое разрешение на сервере. Клиентской проверки недостаточно.
- Ограничить размер тела запроса и время ответа; добавить rate limiting.
- Не сохранять изображения дольше необходимого; определить срок хранения и уведомить пользователя.
- Не логировать содержимое изображений, API-ключи и персональные данные.
- API-ключ хранить в переменной окружения backend, не в `site/app.js` и не в HTML.
- Обрабатывать сетевые ошибки, таймауты провайдера, лимиты и некорректный ответ модели.
- Возвращать пользователю безопасные сообщения, а подробности ошибок писать в серверный лог без секретов.

## Переменные окружения (будущие)

```env
PORT=3000
DEEPSEEK_API_KEY=replace_with_secret
```

Это пример имён, не готовая конфигурация. Не добавлять настоящий `.env` в репозиторий; создать `.env.example` без секретных значений.

## Подключение frontend

Заменить демонстрационный `setTimeout` в `site/app.js` на `fetch('/api/analyze', { method: 'POST', body: formData })`. При успехе заполнить карточку из `result.title` и `result.description`; при ошибке вернуть интерфейс в предсказуемое состояние и показать текст из API. Добавить обработку `response.ok`, JSON parse errors и abort/timeout. Не задавать `Content-Type` вручную для `FormData`: браузер сам добавит multipart boundary.

## Запуск

Текущий frontend открывается напрямую. После появления backend следует добавить отдельные инструкции запуска, `package.json`, `.env.example`, команды разработки и тестирования. До этого не указывать команды npm как уже существующие.
