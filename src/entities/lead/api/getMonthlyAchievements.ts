import type { Payload } from 'payload'

/** Belarus / Minsk — UTC+3 year-round (no DST). */
const MINSK_OFFSET = '+03:00'

export type MonthlyAchievements = {
  /** e.g. «ноябрь 2026» */
  periodLabel: string
  year: number
  month: number
  /** Non-spam leads created in the period */
  received: number
  /** Of received, status = done */
  completed: number
  /** Sum of actualAmount for completed (fallback: finalAmount) */
  completedAmount: number
}

type LeadMoneyRow = {
  status?: string | null
  actualAmount?: number | null
  finalAmount?: number | null
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/** Calendar month in Europe/Minsk → [start, end) as UTC Dates. */
export function getMonthRangeMinsk(
  year: number,
  month: number,
): { start: Date; end: Date } {
  const start = new Date(`${year}-${pad2(month)}-01T00:00:00${MINSK_OFFSET}`)
  const nextMonth = month === 12 ? 1 : month + 1
  const nextYear = month === 12 ? year + 1 : year
  const end = new Date(
    `${nextYear}-${pad2(nextMonth)}-01T00:00:00${MINSK_OFFSET}`,
  )
  return { start, end }
}

/** Previous full calendar month relative to `now` in Europe/Minsk. */
export function getPreviousMonthMinsk(now: Date = new Date()): {
  year: number
  month: number
} {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Minsk',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(now)

  const year = Number(parts.find((p) => p.type === 'year')?.value)
  const month = Number(parts.find((p) => p.type === 'month')?.value)

  if (!year || !month) {
    const d = new Date(now)
    d.setUTCMonth(d.getUTCMonth() - 1)
    return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 }
  }

  if (month === 1) return { year: year - 1, month: 12 }
  return { year, month: month - 1 }
}

export function formatMonthLabelRu(year: number, month: number): string {
  const mid = new Date(`${year}-${pad2(month)}-15T12:00:00${MINSK_OFFSET}`)
  return new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Minsk',
    month: 'long',
    year: 'numeric',
  }).format(mid)
}

function leadCompletedAmount(lead: LeadMoneyRow): number {
  if (lead.actualAmount != null && Number.isFinite(Number(lead.actualAmount))) {
    return Number(lead.actualAmount)
  }
  if (lead.finalAmount != null && Number.isFinite(Number(lead.finalAmount))) {
    return Number(lead.finalAmount)
  }
  return 0
}

export async function getMonthlyAchievements(
  payload: Payload,
  options?: { year?: number; month?: number },
): Promise<MonthlyAchievements> {
  const { year, month } =
    options?.year && options?.month
      ? { year: options.year, month: options.month }
      : getPreviousMonthMinsk()

  const { start, end } = getMonthRangeMinsk(year, month)

  let received = 0
  let completed = 0
  let completedAmount = 0
  let page = 1
  const limit = 200

  for (;;) {
    const result = await payload.find({
      collection: 'leads',
      where: {
        and: [
          { createdAt: { greater_than_equal: start.toISOString() } },
          { createdAt: { less_than: end.toISOString() } },
          { status: { not_equals: 'spam' } },
        ],
      },
      limit,
      page,
      depth: 0,
      overrideAccess: true,
      select: {
        status: true,
        actualAmount: true,
        finalAmount: true,
      },
    })

    for (const doc of result.docs as LeadMoneyRow[]) {
      received += 1
      if (doc.status === 'done') {
        completed += 1
        completedAmount += leadCompletedAmount(doc)
      }
    }

    if (!result.hasNextPage) break
    page += 1
  }

  return {
    periodLabel: formatMonthLabelRu(year, month),
    year,
    month,
    received,
    completed,
    completedAmount,
  }
}
