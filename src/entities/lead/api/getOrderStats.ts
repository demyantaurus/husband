import type { Payload } from 'payload'

import {
  LEAD_STATUS_LABELS,
  ORDER_SOURCE_LABELS,
  type OrderSource,
} from '../model/orderSource'

export type OrderStatsBucket = {
  key: string
  label: string
  count: number
  quotedSum: number
  actualSum: number
}

export type OrderStatsResult = {
  total: number
  quotedSum: number
  actualSum: number
  averageActual: number
  withActual: number
  withQuoted: number
  byStatus: OrderStatsBucket[]
  bySource: OrderStatsBucket[]
  byMaster: OrderStatsBucket[]
  recentDays: Array<{
    date: string
    count: number
    actualSum: number
  }>
}

type LeadRow = {
  status?: string | null
  orderSource?: string | null
  assignee?: number | { id: number; name?: string | null; email?: string | null } | null
  quotedPrice?: number | null
  finalAmount?: number | null
  actualAmount?: number | null
  createdAt: string
}

function emptyBucket(key: string, label: string): OrderStatsBucket {
  return { key, label, count: 0, quotedSum: 0, actualSum: 0 }
}

function addToBucket(bucket: OrderStatsBucket, lead: LeadRow) {
  bucket.count += 1
  const quoted =
    lead.finalAmount != null && Number.isFinite(Number(lead.finalAmount))
      ? Number(lead.finalAmount)
      : Number(lead.quotedPrice) || 0
  bucket.quotedSum += quoted
  bucket.actualSum += Number(lead.actualAmount) || 0
}

function dayKey(iso: string): string {
  try {
    return new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/Minsk',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(iso))
  } catch {
    return iso.slice(0, 10)
  }
}

function assigneeKey(lead: LeadRow): string {
  if (lead.assignee == null) return 'none'
  if (typeof lead.assignee === 'object') return String(lead.assignee.id)
  return String(lead.assignee)
}

function assigneeLabel(
  lead: LeadRow,
  names: Map<string, string>,
): string {
  const key = assigneeKey(lead)
  if (key === 'none') return 'Без исполнителя'
  if (typeof lead.assignee === 'object' && lead.assignee) {
    return lead.assignee.name?.trim() || lead.assignee.email || `Мастер #${lead.assignee.id}`
  }
  return names.get(key) || `Мастер #${key}`
}

export async function getOrderStats(payload: Payload): Promise<OrderStatsResult> {
  const result = await payload.find({
    collection: 'leads',
    limit: 5000,
    depth: 1,
    overrideAccess: true,
    sort: '-createdAt',
  })

  const leads = result.docs as LeadRow[]

  const masters = await payload.find({
    collection: 'users',
    where: { role: { equals: 'master' } },
    limit: 200,
    depth: 0,
    overrideAccess: true,
  })

  const masterNames = new Map<string, string>()
  for (const user of masters.docs) {
    const id = String(user.id)
    masterNames.set(
      id,
      (user as { name?: string | null }).name?.trim() ||
        (user as { email?: string }).email ||
        `Мастер #${id}`,
    )
  }

  const statusMap = new Map<string, OrderStatsBucket>()
  for (const [key, label] of Object.entries(LEAD_STATUS_LABELS)) {
    statusMap.set(key, emptyBucket(key, label))
  }

  const sourceMap = new Map<string, OrderStatsBucket>()
  for (const [key, label] of Object.entries(ORDER_SOURCE_LABELS)) {
    sourceMap.set(key, emptyBucket(key, label))
  }

  const masterMap = new Map<string, OrderStatsBucket>()
  masterMap.set('none', emptyBucket('none', 'Без исполнителя'))
  for (const [id, label] of masterNames) {
    masterMap.set(id, emptyBucket(id, label))
  }

  let quotedSum = 0
  let actualSum = 0
  let withQuoted = 0
  let withActual = 0

  const dayMap = new Map<string, { count: number; actualSum: number }>()
  const today = new Date()
  for (let i = 29; i >= 0; i -= 1) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)
    const key = dayKey(d.toISOString())
    dayMap.set(key, { count: 0, actualSum: 0 })
  }

  for (const lead of leads) {
    const quotedBase =
      lead.finalAmount != null && Number.isFinite(Number(lead.finalAmount))
        ? Number(lead.finalAmount)
        : Number(lead.quotedPrice) || 0
    const actual = Number(lead.actualAmount) || 0
    if (
      (lead.finalAmount != null && Number.isFinite(Number(lead.finalAmount))) ||
      (lead.quotedPrice != null && Number.isFinite(Number(lead.quotedPrice)))
    ) {
      withQuoted += 1
      quotedSum += quotedBase
    }
    if (lead.actualAmount != null && Number.isFinite(Number(lead.actualAmount))) {
      withActual += 1
      actualSum += actual
    }

    const statusKey = String(lead.status || 'new')
    if (!statusMap.has(statusKey)) {
      statusMap.set(statusKey, emptyBucket(statusKey, LEAD_STATUS_LABELS[statusKey] || statusKey))
    }
    addToBucket(statusMap.get(statusKey)!, lead)

    const sourceKey = (lead.orderSource || 'website') as OrderSource | string
    if (!sourceMap.has(sourceKey)) {
      sourceMap.set(
        sourceKey,
        emptyBucket(
          sourceKey,
          ORDER_SOURCE_LABELS[sourceKey as OrderSource] || sourceKey,
        ),
      )
    }
    addToBucket(sourceMap.get(sourceKey)!, lead)

    const masterKey = assigneeKey(lead)
    if (!masterMap.has(masterKey)) {
      masterMap.set(masterKey, emptyBucket(masterKey, assigneeLabel(lead, masterNames)))
    }
    addToBucket(masterMap.get(masterKey)!, lead)

    const day = dayKey(lead.createdAt)
    const dayBucket = dayMap.get(day)
    if (dayBucket) {
      dayBucket.count += 1
      dayBucket.actualSum += actual
    }
  }

  const byMaster = [...masterMap.values()]
    .filter((row) => row.count > 0 || row.key !== 'none' || masterMap.size === 1)
    .sort((a, b) => b.actualSum - a.actualSum || b.count - a.count)

  return {
    total: leads.length,
    quotedSum,
    actualSum,
    averageActual: withActual > 0 ? actualSum / withActual : 0,
    withActual,
    withQuoted,
    byStatus: [...statusMap.values()],
    bySource: [...sourceMap.values()],
    byMaster,
    recentDays: [...dayMap.entries()].map(([date, value]) => ({
      date,
      count: value.count,
      actualSum: value.actualSum,
    })),
  }
}
