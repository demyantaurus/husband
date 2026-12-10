import type { AdminViewServerProps } from 'payload'

import { DefaultTemplate } from '@payloadcms/next/templates'
import { Gutter } from '@payloadcms/ui'
import Link from 'next/link'
import React from 'react'

import { getOrderStats } from '@/entities/lead/api/getOrderStats'

function formatMoney(value: number): string {
  return new Intl.NumberFormat('ru-BY', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  }).format(value)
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

function BreakdownTable({
  title,
  rows,
}: {
  title: string
  rows: Array<{ label: string; count: number; quotedSum: number; actualSum: number }>
}) {
  return (
    <section style={{ marginTop: 28 }}>
      <h2 style={{ fontSize: 18, marginBottom: 12 }}>{title}</h2>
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
              <th style={{ padding: '8px 10px' }}>Категория</th>
              <th style={{ padding: '8px 10px' }}>Заказов</th>
              <th style={{ padding: '8px 10px' }}>Предчек, руб.</th>
              <th style={{ padding: '8px 10px' }}>Факт, руб.</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.label}
                style={{ borderBottom: '1px solid var(--theme-elevation-100)' }}
              >
                <td style={{ padding: '8px 10px' }}>{row.label}</td>
                <td style={{ padding: '8px 10px' }}>{row.count}</td>
                <td style={{ padding: '8px 10px' }}>{formatMoney(row.quotedSum)}</td>
                <td style={{ padding: '8px 10px' }}>{formatMoney(row.actualSum)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export async function OrderStatsView({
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
        <h1>Статистика заказов</h1>
        <p>Войдите в админку, чтобы увидеть статистику.</p>
      </Gutter>
    )
  }

  const stats = await getOrderStats(payload)
  const maxDayCount = Math.max(1, ...stats.recentDays.map((d) => d.count))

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
            alignItems: 'baseline',
            gap: 16,
            marginBottom: 8,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <h1 style={{ margin: 0 }}>Статистика заказов</h1>
            <p style={{ color: 'var(--theme-elevation-600)', marginTop: 8 }}>
              Свод по заявкам: количество, предчек, факт, статусы, источники и мастера.
            </p>
          </div>
          <Link href="/admin/collections/leads" style={{ textDecoration: 'underline' }}>
            Все заявки →
          </Link>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
            marginTop: 20,
          }}
        >
          <StatCard label="Всего заказов" value={String(stats.total)} />
          <StatCard
            label="Сумма предчеков"
            value={`${formatMoney(stats.quotedSum)} руб.`}
            hint={`Заполнено у ${stats.withQuoted}`}
          />
          <StatCard
            label="Фактическая выручка"
            value={`${formatMoney(stats.actualSum)} руб.`}
            hint={`Заполнено у ${stats.withActual}`}
          />
          <StatCard
            label="Средний чек (факт)"
            value={`${formatMoney(stats.averageActual)} руб.`}
          />
        </div>

        <BreakdownTable title="По статусам" rows={stats.byStatus} />
        <BreakdownTable title="По источникам" rows={stats.bySource} />
        <BreakdownTable title="По мастерам (исполнителям)" rows={stats.byMaster} />

        <section style={{ marginTop: 28, marginBottom: 40 }}>
          <h2 style={{ fontSize: 18, marginBottom: 12 }}>Заявки за 30 дней</h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${stats.recentDays.length}, minmax(8px, 1fr))`,
              alignItems: 'end',
              gap: 4,
              height: 140,
              padding: '12px 4px',
              background: 'var(--theme-elevation-50)',
              border: '1px solid var(--theme-elevation-150)',
              borderRadius: 8,
            }}
          >
            {stats.recentDays.map((day) => (
              <div
                key={day.date}
                title={`${day.date}: ${day.count} заказ(ов), факт ${formatMoney(day.actualSum)} руб.`}
                style={{
                  height: `${Math.max(4, Math.round((day.count / maxDayCount) * 100))}%`,
                  background:
                    day.count > 0
                      ? 'var(--theme-success-500, #3d9970)'
                      : 'var(--theme-elevation-150)',
                  borderRadius: 2,
                  minHeight: 4,
                }}
              />
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              color: 'var(--theme-elevation-500)',
              fontSize: 12,
              marginTop: 8,
            }}
          >
            <span>{stats.recentDays[0]?.date}</span>
            <span>{stats.recentDays[stats.recentDays.length - 1]?.date}</span>
          </div>
        </section>
      </Gutter>
    </DefaultTemplate>
  )
}
