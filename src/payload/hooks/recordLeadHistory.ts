import type { CollectionBeforeChangeHook, PayloadRequest } from 'payload'

const TRACKED_FIELDS: Array<{ key: string; label: string }> = [
  { key: 'status', label: 'Статус' },
  { key: 'assignee', label: 'Исполнитель' },
  { key: 'name', label: 'Имя' },
  { key: 'phone', label: 'Телефон' },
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
  if (typeof value === 'object' && value !== null && 'id' in value) {
    const obj = value as {
      id: unknown
      name?: string | null
      email?: string | null
      title?: string | null
    }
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

function existingHistory(
  originalDoc: { changeHistory?: HistoryRow[] | null } | null | undefined,
  data: Record<string, unknown>,
): HistoryRow[] {
  const fromData = data.changeHistory
  if (Array.isArray(fromData)) return [...fromData]
  return Array.isArray(originalDoc?.changeHistory) ? [...originalDoc.changeHistory] : []
}

function mergedField(
  key: string,
  data: Record<string, unknown>,
  originalDoc: Record<string, unknown> | null | undefined,
): unknown {
  if (data[key] !== undefined) return data[key]
  return originalDoc?.[key]
}

/**
 * Append history on the same update — avoids nested `payload.update` inside afterChange
 * (which ran before the outer DB transaction committed and could hang on re-read/populate).
 */
export const appendLeadHistoryBeforeChange: CollectionBeforeChangeHook = ({
  data,
  operation,
  originalDoc,
  req,
  context,
}) => {
  if (context?.skipHistoryHook || !data) return data

  const lines: string[] = []
  let summary = ''

  if (operation === 'create') {
    summary = 'Заявка создана'
    if (data.promoCode) lines.push(`Промокод: ${data.promoCode}`)
    if (data.orderSource) lines.push(`Источник: ${data.orderSource}`)
  } else {
    const base = (originalDoc ?? {}) as Record<string, unknown>
    for (const field of TRACKED_FIELDS) {
      const prev = base[field.key]
      const next = mergedField(field.key, data as Record<string, unknown>, base)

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

    if (lines.length === 0) return data

    summary =
      lines.length === 1 ? lines[0]! : `Изменено полей: ${lines.length}`
  }

  const entry: HistoryRow = {
    at: new Date().toISOString(),
    actorName: actorLabel(req),
    actor: req.user?.id != null ? Number(req.user.id) : null,
    summary,
    details: lines.length > 0 ? lines.join('\n') : null,
  }

  data.changeHistory = [
    ...existingHistory(
      originalDoc as { changeHistory?: HistoryRow[] | null } | null | undefined,
      data as Record<string, unknown>,
    ),
    entry,
  ].slice(-100)

  return data
}