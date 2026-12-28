# Деплой

## Переменные окружения

Скопируйте `.env.example` → `.env` на сервере и заполните:

| Переменная | Обязательно | Описание |
|------------|-------------|----------|
| `NEXT_PUBLIC_SITE_URL` | да | Канонический URL (`https://example.ru`) |
| `PAYLOAD_SECRET` | да | ≥32 случайных символа |
| `DATABASE_URI` / `POSTGRES_*` | да | Postgres (в Compose задаётся через `POSTGRES_*`) |
| `TELEGRAM_BOT_TOKEN` | для заявок | токен BotFather |
| `TELEGRAM_CHAT_ID` | для заявок | id чата/группы |
| `CRON_SECRET` | для cron | секрет Vercel Cron (`Authorization: Bearer`): месячный отчёт и ежедневная проверка отзывов |
| `NEXT_PUBLIC_YANDEX_METRIKA_ID` | нет | Метрика |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | нет | GA4 |

## Production Compose (одна команда)

```bash
npm run docker:up
# или: bash scripts/docker-up.sh -d
```

Порядок: Postgres → seed (схема + демо-контент) → app.  
Сид идемпотентен: при повторном запуске не дублирует данные.

```bash
docker compose ps
curl -s http://localhost:3000/api/health
```

После первого запуска откройте `/admin` и создайте пользователя.

## Бэкапы

- БД: `docker compose exec db pg_dump -U husband husband > backup.sql`
- Медиа: volume `media_data` (`docker volume inspect husband_media_data`)

## TLS

Поставьте reverse-proxy (Caddy / nginx / Cloudflare) на `app:3000`.  
Пример Caddy:

```caddyfile
example.ru {
  encode gzip
  reverse_proxy localhost:3000
}
```

## Проверка после выката

1. `/` и `/services` открываются  
2. `/sitemap.xml`, `/robots.txt`  
3. Форма заявки → запись в `/admin` → сообщение в Telegram  
4. `/api/health` → `{"ok":true,"db":true,...}`  
5. Lighthouse / Rich Results (JSON-LD на главной и услугах)

## Отзывы с площадок

В админке: **Настройки → Мониторинг отзывов** (можно выключить ежедневную проверку), **Страницы с отзывами** (ссылки на объявления Куфара, профили Онлайнера и аналогичные страницы), сводка **Отзывы с площадок**.

Vercel Cron раз в сутки вызывает `/api/cron/external-reviews`. Нужны `CRON_SECRET` и, для уведомлений, `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID`. На проде схема применяется миграциями Payload при старте; локально и в Docker-сиде по-прежнему можно использовать `PAYLOAD_PUSH_SCHEMA=true`.
