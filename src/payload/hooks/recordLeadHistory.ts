import type { CollectionAfterChangeHook, PayloadRequest } from 'payload'

import { contactMethodLabel } from '@/entities/lead/model/contactMethod'

const TRACKED_FIELDS: Array<{ key: string; label: string }> = [
  { key: 'status', label: 'Статус' },
  { key: 'assignee', label: 'Исполнитель' },
  { key: 'name', label: 'Имя' },
  { key: 'phone', label: 'Телефон' },
  { key: 'contactMethod', label: 'Способ связи' },
  { key: 'email', label: 'Почта' },
  { key: 'address', label: 'Адрес' },
  { key: 'message', label: 'Комментарий' },
  { key: 'service', label: 'Услуга' },
  { key: 'orderSource', label: 'Источник' },
  { key: 'promoCode', label: 'Промокод' },
  { key: 'quotedPrice', label: 'Цена до скидки' },
  { key: 'finalAmount', label: 'К оплате' },
  { key: 'actualAmount', label: 'Факт оплачено' },
  { key: 'adminNotes', label: 'Заметки' },
]

const STATUS_LABELS: Record<string, string> = {
  new: 'Новая',
  in_progress: 'В работе',
  done: 'Завершена',
  spam: 'Спам',
}

function relationId(value: unknown): number | null {
  if (value == null || value === '') return null
  if (typeof value === 'object' && value !== null && 'id' in value) {
    const id = Number((value as { id: unknown }).id)
    return Number.isFinite(id) ? id : null
  }
  const id = Number(value)
  return Number.isFinite(id) ? id : null
}

function formatValue(key: string, value: unknown): string {
  if (value == null || value === '') return '—'
  if (key === 'status') return STATUS_LABELS[String(value)] || String(value)
  if (key === 'contactMethod') return contactMethodLabel(String(value)) || String(value)
  if (typeof value === 'object' && value !== null && 'id' in value) {
    const obj = value as { id: unknown; name?: string | null; email?: string | null; title?: string | null }
    return obj.name || obj.title || obj.email || `#${obj.id}`
  }
  if (typeof value === 'number') return String(value)
  return String(value)
}

function actorLabel(req: PayloadRequest): string {
  const user = req.user as { name?: string | null; email?: string | null; id?: number } | null
  if (!user) return 'Система / сайт'
  return user.name?.trim() || user.email || `Пользователь #${user.id}`
}

type HistoryRow = {
  id?: string
  at: string
  actorName: string
  actor?: number | null
  summary: string
  details?: string | null
}

function existingHistory(doc: { changeHistory?: HistoryRow[] | null }): HistoryRow[] {
  return Array.isArray(doc.changeHistory) ? [...doc.changeHistory] : []
}

export const recordLeadHistory: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  req,
  context,
}) => {
  if (context?.skipHistoryHook) return doc

  const lines: string[] = []
  let summary = ''

  if (operation === 'create') {
    summary = 'Заявка создана'
    if (doc.promoCode) lines.push(`Промокод: ${doc.promoCode}`)
    if (doc.orderSource) lines.push(`Источник: ${doc.orderSource}`)
  } else {
    for (const field of TRACKED_FIELDS) {
      const prev = previousDoc?.[field.key as keyof typeof previousDoc]
      const next = doc[field.key as keyof typeof doc]

      const prevId = relationId(prev)
      const nextId = relationId(next)
      const isRelation = ['assignee', 'service', 'promo', 'customer'].includes(field.key)

      const changed = isRelation
        ? prevId !== nextId
        : formatValue(field.key, prev) !== formatValue(field.key, next)

      if (!changed) continue
      lines.push(
        `${field.label}: ${formatValue(field.key, prev)} → ${formatValue(field.key, next)}`,
      )
    }

    if (lines.length === 0) return doc
    summary =
      lines.length === 1
        ? lines[0]!
        : `Изменено полей: ${lines.length}`
  }

  const entry: HistoryRow = {
    at: new Date().toISOString(),
    actorName: actorLabel(req),
    actor: req.user?.id != null ? Number(req.user.id) : null,
    summary,
    details: lines.length > 0 ? lines.join('\n') : null,
  }

  const history = [...existingHistory(doc), entry].slice(-100)

  try {
    const updated = await req.payload.update({
      collection: 'leads',
      id: doc.id,
      overrideAccess: true,
      data: { changeHistory: history },
      context: {
        skipHistoryHook: true,
        skipTelegramHook: true,
        skipCustomerHook: true,
        skipPromoHook: true,
      },
      depth: 0,
    })
    return updated
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to record lead change history' })
    return doc
  }
}
