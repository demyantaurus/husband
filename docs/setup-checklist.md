# Чеклист доступов и окружения

Заполнить до продакшен-деплоя. Секреты хранить только в `.env` / секретах хостинга, не в git.

## Telegram

- [ ] Создан бот через [@BotFather](https://t.me/BotFather) → `TELEGRAM_BOT_TOKEN`
- [ ] Известен chat_id получателя заявок (личка или группа) → `TELEGRAM_CHAT_ID`
- [ ] Бот добавлен в группу (если заявки в группу) и может писать сообщения
- [ ] Проверена тестовая отправка: `npm run test:telegram`

Как узнать chat_id: написать боту / добавить в группу → вызвать `https://api.telegram.org/bot<TOKEN>/getUpdates`.

## Домен и DNS

- [ ] Домен зарегистрирован
- [ ] A/AAAA (или CNAME) на сервер
- [ ] HTTPS (Caddy / nginx / Cloudflare)
- [ ] `NEXT_PUBLIC_SITE_URL` = канонический URL без хвоста `/`

## Аналитика и Search Console

- [ ] Яндекс.Метрика → ID счётчика
- [ ] Google Analytics 4 (опционально) → Measurement ID
- [ ] Яндекс.Вебмастер – верификация
- [ ] Google Search Console – верификация
- [ ] Коды верификации можно положить в SiteSettings (этап 2 CMS)

## Payload / БД

- [ ] `PAYLOAD_SECRET` – длинная случайная строка (≥32 символов)
- [ ] `DATABASE_URI` – Postgres connection string
- [ ] Первый admin-пользователь создан через `/admin` при первом запуске
- [ ] Volume для media uploads смонтирован и бэкапится

## Локальная разработка

- [ ] Node.js ≥ 22.23.3 (`nvm use` / `.nvmrc`)
- [ ] `.env` скопирован из `.env.example`
- [ ] Postgres: `docker compose --profile dev up db-dev -d`
- [ ] `npm install && npm run dev`

## Docker / сервер

- [ ] Docker + Compose на хосте
- [ ] `.env` скопирован из `.env.example` и заполнен
- [ ] `CRON_SECRET` задан, если нужны `/api/cron/*`
- [ ] Порты 3000 (app) и 5432 (db, только внутренняя сеть) согласованы
- [ ] План бэкапа: `pg_dump` + папка `media`

## Контент перед запуском

- [ ] Заполнен [content-brief.md](./content-brief.md)
- [ ] Согласованы [design-tokens.md](./design-tokens.md)
- [ ] Юридические тексты (ПДн) готовы
