import type { AdminViewServerProps } from 'payload'

import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'
import React from 'react'

import { getExternalReviewStats } from '@/entities/external-review/api/getExternalReviewStats'

import { ExternalReviewsSyncButton } from './ExternalReviewsSyncButton'

function formatDate(value: string | null): string {
  if (!value) return '—'
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(new Date(value))
  } catch {
    return value
  }
}

function StatCard({
  label,
  value,
  hint,
}: {
  label: string
  value: string
  hint?: string
}) {
  return (
    <div
      style={{
        background: 'var(--theme-elevation-50)',
        border: '1px solid var(--theme-elevation-150)',
        borderRadius: 8,
        padding: '16px 18px',
        minWidth: 0,
      }}
    >
      <div style={{ color: 'var(--theme-elevation-600)', fontSize: 13, marginBottom: 6 }}>
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.15 }}>{value}</div>
      {hint ? (
        <div style={{ color: 'var(--theme-elevation-500)', fontSize: 12, marginTop: 8 }}>
          {hint}
        </div>
      ) : null}
    </div>
  )
}

export async function ExternalReviewsView({
  initPageResult,
  params,
  searchParams,
  user,
}: AdminViewServerProps) {
  const {
    req: { user: authUser, payload, i18n },
    permissions,
    visibleEntities,
    locale,
  } = initPageResult

  if (!authUser) {
    return (
      <Gutter>
        <h1>Отзывы с площадок</h1>
        <p>Войдите в админку, чтобы увидеть сводку.</p>
      </Gutter>
    )
  }

  const stats = await getExternalReviewStats(payload)

  return (
    <DefaultTemplate
      i18n={i18n}
      locale={locale}
      params={params}
      payload={payload}
      permissions={permissions}
      searchParams={searchParams}
      user={user}
      visibleEntities={visibleEntities}
    >
      <Gutter>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 16,
            marginBottom: 8,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h1 style={{ margin: 0 }}>Отзывы с площадок</h1>
            <p style={{ color: 'var(--theme-elevation-600)', marginTop: 8, maxWidth: 640 }}>
              Сводка отзывов под вашими объявлениями на Куфаре, Онлайнере и других площадках.
              Раз в день система проверяет новые отзывы и присылает ссылку в Telegram.
            </p>
          </div>
          <ExternalReviewsSyncButton />
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
            marginTop: 20,
          }}
        >
          <StatCard
            label="Мониторинг"
            value={stats.enabled ? 'Включён' : 'Выключен'}
            hint={
              stats.notifyTelegram
                ? 'Новые отзывы уходят в Telegram'
                : 'Уведомления в Telegram выключены'
            }
          />
          <StatCard label="Страниц" value={String(stats.sources)} hint="Ссылки из админки" />
          <StatCard label="Собрано отзывов" value={String(stats.total)} />
          <StatCard
            label="Последняя проверка"
            value={stats.lastRunAt ? formatDate(stats.lastRunAt) : 'Ещё не было'}
            hint={stats.lastRunStatus || undefined}
          />
        </div>

        <p style={{ marginTop: 16 }}>
          <Link href="/admin/globals/review-monitor">Включить или выключить мониторинг</Link>
          {' · '}
          <Link href="/admin/collections/review-sources">Страницы с отзывами</Link>
          {' · '}
          <Link href="/admin/collections/external-reviews">Все собранные отзывы</Link>
        </p>

        <section style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>По площадкам</h2>
          <div style={{ overflowX: 'auto' }}>
            <table
              style={{
                width: '100%',
                borderCollapse: 'collapse',
                fontSize: 14,
              }}
            >
              <thead>
                <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--theme-elevation-150)' }}>
                  <th style={{ padding: '8px 10px' }}>Площадка</th>
                  <th style={{ padding: '8px 10px' }}>Страниц</th>
                  <th style={{ padding: '8px 10px' }}>Отзывов</th>
                  <th style={{ padding: '8px 10px' }}>Средняя оценка</th>
                </tr>
              </thead>
              <tbody>
                {stats.byBoard.map((row) => (
                  <tr
                    key={row.board}
                    style={{ borderBottom: '1px solid var(--theme-elevation-100)' }}
                  >
                    <td style={{ padding: '8px 10px' }}>{row.label}</td>
                    <td style={{ padding: '8px 10px' }}>{row.sources}</td>
                    <td style={{ padding: '8px 10px' }}>{row.count}</td>
                    <td style={{ padding: '8px 10px' }}>
                      {row.averageRating != null ? `${row.averageRating} / 5` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section style={{ marginTop: 28, marginBottom: 40 }}>
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>Последние отзывы</h2>
          {stats.recent.length === 0 ? (
            <p style={{ color: 'var(--theme-elevation-600)' }}>
              Пока пусто. Добавьте ссылку на объявление Куфара или профиль Онлайнера и нажмите
              «Проверить сейчас».
            </p>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {stats.recent.map((review) => (
                <article
                  key={review.id}
                  style={{
                    border: '1px solid var(--theme-elevation-150)',
                    borderRadius: 8,
                    padding: '14px 16px',
                    background: 'var(--theme-elevation-50)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                      marginBottom: 6,
                    }}
                  >
                    <strong>
                      {review.authorName}
                      {review.rating != null ? ` · ${review.rating}/5` : ''}
                    </strong>
                    <span style={{ color: 'var(--theme-elevation-600)', fontSize: 13 }}>
                      {review.boardLabel} · {review.sourceTitle}
                    </span>
                  </div>
                  <p style={{ margin: '0 0 8px', whiteSpace: 'pre-wrap' }}>{review.text}</p>
                  <div style={{ fontSize: 13, color: 'var(--theme-elevation-600)' }}>
                    {formatDate(review.reviewedAt || review.firstSeenAt)}
                    {review.reviewUrl ? (
                      <>
                        {' · '}
                        <a href={review.reviewUrl} target="_blank" rel="noopener noreferrer">
                          Открыть на площадке
                        </a>
                      </>
                    ) : null}
                    {' · '}
                    <Link href={`/admin/collections/external-reviews/${review.id}`}>В кабинете</Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </Gutter>
    </DefaultTemplate>
  )
}
