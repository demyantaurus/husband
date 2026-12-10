# Мастер на час

Сайт услуг «мастер на час»: Next.js 16 + Payload CMS 3 + FSD + Docker.  
Заявки сохраняются в админке и уходят в Telegram.

## Запуск одной командой (Docker)

```bash
npm run docker:up
```

или без npm:

```bash
bash scripts/docker-up.sh -d
```

Поднимает **Postgres → seed → приложение**. Если нет `.env`, копирует из `.env.example`.

- Сайт: http://localhost:3000  
- Админка: http://localhost:3000/admin (создайте пользователя при первом входе)  
- Health: http://localhost:3000/api/health  

Остановка: `npm run docker:down`  
Логи: `npm run docker:logs`

## Документация

- [Контент-бриф](docs/content-brief.md)
- [Дизайн-токены](docs/design-tokens.md)
- [Чеклист доступов](docs/setup-checklist.md)
- [Архитектура](docs/architecture.md)
- [Деплой](docs/deploy.md)

## Требования

- Docker + Compose  
- Для локальной разработки без полного Docker: Node.js **≥ 22.23.3** (`.nvmrc`)

## Безопасность зависимостей

`npm audit` — в основном **low** (transitive `deepmerge` в Payload).  
`npm audit fix --force` **нельзя** — откатывает Payload до 0.x.

## Локальная разработка (опционально)

```bash
nvm use
cp .env.example .env
docker compose --profile dev up db-dev -d
npm install
npm run seed
npm run dev
```

## Скрипты

| Команда | Описание |
|---------|----------|
| `npm run docker:up` | весь стек в Docker (фон) |
| `npm run docker:up:fg` | Docker в foreground |
| `npm run docker:down` | остановить стек |
| `npm run docker:logs` | логи |
| `npm run seed` | демо-контент (локально) |
| `npm run test:telegram` | тест Bot API |

## Telegram

1. `@BotFather` → `TELEGRAM_BOT_TOKEN` в `.env`  
2. `TELEGRAM_CHAT_ID`  
3. Перезапуск: `npm run docker:up`  
