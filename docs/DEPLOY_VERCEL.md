# Деплой на Vercel (Hobby) + Neon + Blob

Цель: бесплатный превью-стенд на Vercel без привязки к платформе. Если **не заданы** переменные Vercel (Blob, Marketplace Postgres), приложение ведёт себя как раньше: медиа в `./media`, `DATABASE_URI`, `docker compose` без изменений.

## Что включается по env

| Переменная | Эффект |
|------------|--------|
| `BLOB_READ_WRITE_TOKEN` | Payload использует Vercel Blob для коллекции `media` |
| `DATABASE_URL` / `POSTGRES_URL` | Строка БД, если нет `DATABASE_URI` |
| `VERCEL=1` (автоматически) | Узкий пул Postgres для serverless |
| `NEXT_PUBLIC_SITE_URL` | Канонический URL; иначе `https://<VERCEL_PROJECT_PRODUCTION_URL>` или preview |

Схема БД на production: **миграции** (`payload migrate`), не `push`. Локальная разработка по желанию: `PAYLOAD_PUSH_SCHEMA=true`.

## 1. Импорт репозитория в Vercel

1. [vercel.com](https://vercel.com) → **Add New** → **Project** → импорт Git-репозитория.
2. Framework: **Next.js** (определяется автоматически).
3. Node.js: **22.x** (см. `engines` в `package.json`).
4. Build Command: **`vercel-build`** (`scripts/vercel-build.mjs`) — пытается `payload migrate`, затем `next build`.

## 2. Хранилище в Vercel (Storage)

В проекте → **Storage**:

1. **Neon Postgres** — создать / подключить. Vercel проставит `POSTGRES_URL` и/или `DATABASE_URL`.
2. **Blob** — создать store. Vercel проставит `BLOB_READ_WRITE_TOKEN`.

Явно задавать `DATABASE_URI` не обязательно: приложение читает `DATABASE_URI` → `DATABASE_URL` → `POSTGRES_URL`. При желании можно продублировать pooled URL в `DATABASE_URI` для единообразия с VPS.

Используйте **pooled** connection string Neon (с `-pooler` в хосте) для serverless runtime.

На этапе **`vercel-build`** (`payload migrate`) приложение автоматически предпочитает **`DATABASE_URL_UNPOOLED`** / **`POSTGRES_URL_NON_POOLING`** (их выставляет Marketplace Neon). Если миграция на build падает по таймауту, добавьте в Vercel переменную `PG_CONNECT_TIMEOUT_MS=60000` (как в `.env.example`).

**Пул Postgres:** задайте `PG_POOL_MAX` ≥ **2** (на Vercel часто `5`). Значение `1` приводит к таймауту `timeout exceeded when trying to connect` во время `payload migrate` и SSG — адаптер держит один клиент из пула для reconnect, а запросы Drizzle ждут второй.

Чтобы **не** запускать migrate на build (миграции уже применены вручную): `SKIP_PAYLOAD_MIGRATE_ON_BUILD=1`. Иначе ошибка migrate **прерывает** сборку.

## 3. Обязательные переменные окружения

В **Settings → Environment Variables** (Production и Preview):

| Переменная | Значение |
|------------|----------|
| `PAYLOAD_SECRET` | ≥ 32 случайных символа |
| `TELEGRAM_BOT_TOKEN` | токен бота (если нужны заявки в Telegram) |
| `TELEGRAM_CHAT_ID` | id чата |
| `NEXT_PUBLIC_SITE_URL` | `https://ваш-домен.ru` (рекомендуется для production) |
| `NEXT_PUBLIC_YANDEX_METRIKA_ID` | опционально |
| `NEXT_PUBLIC_GTM_ID` | опционально: `GTM-…` (Tag Manager / Google tag) или иногда `G-…`; переменная **NEXT_PUBLIC_** — после смены нужен **новый билд** |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | опционально: GA4 `G-…`; после смены — новый билд |

`BLOB_READ_WRITE_TOKEN` и URL БД подтягиваются из Storage, если интеграции подключены к проекту.

## 4. Первый деплой

1. Deploy. На этапе сборки выполнится `payload migrate` (нужен доступ к Neon из build).
2. Откройте `https://<домен>/admin` и создайте первого пользователя (admin).
3. Проверьте `/api/health` → `db: true`.

### Наполнение контентом с локальной машины

Подключитесь к **той же** Neon-БД, что и Vercel:

```bash
cp .env.example .env
# DATABASE_URI=postgresql://...pooled...neon.tech/... 
# PAYLOAD_SECRET=тот же что на Vercel

npm run migrate          # если миграции ещё не применялись локально
npm run seed             # демо-контент (идемпотентно)
npm run seed:posts       # 10 статей блога (идемпотентно по slug)
# или: npx tsx scripts/seed-posts.ts
```

Загрузка файлов из локальной папки `media/` в Blob:

```bash
BLOB_READ_WRITE_TOKEN=vercel_blob_... DATABASE_URI=... PAYLOAD_SECRET=... npm run media:upload-blob
```

После загрузки при необходимости пересохраните записи в `/admin` или перезапустите сиды, чтобы обновились варианты размеров (`sizes`).

## 5. Миграции при изменении схемы

Локально (с БД):

```bash
npx payload migrate:create имя_миграции
git add src/migrations
git commit
```

Vercel при следующем деплое выполнит `payload migrate` в `vercel-build`. Docker-стек при старте `seed` тоже вызывает `payload migrate` перед сидом.

## 6. Ограничения Hobby

- Размер serverless upload ~4.5 MB (для тяжёлых загрузок в админке позже можно включить `clientUploads` в `vercelBlobStorage`).
- Build должен достучаться до Neon (типично для Marketplace).

---

## Возврат на обычный хостинг (VPS / docker-compose)

### База данных (Neon → свой Postgres)

**Дамп с Neon** (с локальной машины, `postgresql-client`):

```bash
pg_dump "$DATABASE_URL" --no-owner --no-acl -F c -f husband-neon.dump
```

**Восстановление в Postgres на сервере**:

```bash
# в контейнере db или на хосте с доступом к БД
pg_restore -d husband --clean --if-exists husband-neon.dump
```

Либо plain SQL: `pg_dump "$DATABASE_URL" > backup.sql` и `psql -f backup.sql`.

В `.env` на VPS задайте только `DATABASE_URI=postgresql://user:pass@db:5432/husband`. **Не** задавайте `BLOB_READ_WRITE_TOKEN`, если возвращаете локальное медиа.

### Медиа (Blob → папка `media`)

1. Скачать объекты:

```bash
BLOB_READ_WRITE_TOKEN=... npm run media:download-blob
```

2. Чтобы URL в БД снова указывали на `/api/media/file/...` (а не на blob CDN):

```bash
# без BLOB_READ_WRITE_TOKEN в .env на целевом сервере
DATABASE_URI=postgresql://... PAYLOAD_SECRET=... npm run media:download-blob -- --rewrite-db-urls
```

3. На VPS: `docker compose` монтирует volume `media_data` в `/app/media` — скопируйте скачанные файлы в этот volume или соберите образ с каталогом `media/`.

**Важно про URL в БД:** в режиме Blob Payload хранит **абсолютные** URL (`https://….blob.vercel-storage.com/...`). После отключения Blob:

- пока токен и store живы, старые ссылки в БД могут продолжать открываться;
- для полностью автономного VPS выполните `--rewrite-db-urls` и храните файлы в `./media`.

### Запуск как раньше

```bash
npm run docker:up
```

Стек не требует Vercel-переменных: миграции в `seed`, медиа на диске, `DATABASE_URI` из Compose.

### Откат с Vercel

Удалите интеграции Storage в проекте Vercel или просто перестаньте деплоить; production остаётся на VPS. Репозиторий не содержит Vercel-only кода без env-флагов.