# Архитектура (этап 1)

## Стек

- **Next.js 15** (App Router) + TypeScript
- **Payload CMS 3** в том же приложении (`/admin`, `/api/*`)
- **PostgreSQL 16**
- **Docker Compose** (`app` + `db`; профиль `dev` – только БД)

## FSD-слои (`src/`)

| Слой     | Путь                             | Назначение                                                                    |
| -------- | -------------------------------- | ----------------------------------------------------------------------------- |
| app      | `app/`                           | Next.js routing, layouts, metadata                                            |
| views    | `views/`                         | композиции страниц (FSD `pages`, переименован из‑за конфликта с Pages Router) |
| widgets  | `widgets/`                       | header, footer, hero…                                                         |
| features | `features/`                      | пользовательские сценарии (заявки – этап 5)                                   |
| entities | `entities/`                      | service, lead, review (этап 2+)                                               |
| shared   | `shared/`                        | ui, lib, config, styles                                                       |
| payload  | `payload/` + `payload.config.ts` | CMS collections / config                                                      |

Импорты: `@/*` → `src/*`, `@payload-config` → `src/payload.config.ts`.

## Адаптивные изображения

Payload `Media` генерирует размеры: `thumbnail`, `card`, `tablet`, `desktop` (WebP).  
На сайте – `next/image` с `sizes` под breakpoints из `shared/config/site.ts`.

## Заявки

```
LeadForm → submitLead (zod + rate limit + honeypot)
  → Payload collection `leads`
  → afterChange hook → Telegram Bot API
```

Повторная отправка: чекбокс `resendTelegram` в кабинете администратора.

## SEO

- `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts`
- JSON-LD: LocalBusiness, Service, FAQPage, Review, BreadcrumbList
- Metadata из `seo-defaults` + page-level title/description
- ISR: `revalidate = 60` на `(site)` layout

## Docker

```bash
# только Postgres для локальной разработки
docker compose --profile dev up db-dev -d
cp .env.example .env
npm run dev

# полный стек
docker compose up --build -d
```

Node в Docker: **22.23.4**. Health: `/api/health`. См. [deploy.md](./deploy.md).
