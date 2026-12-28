import { withMinOrder } from '@/shared/api/minOrder'
import { getPayloadClient } from '@/shared/api/payload'

export type AnnouncementItem = {
  id: string | number
  message: string
  badge?: string | null
  tone: 'promo' | 'info'
  linkHref?: string | null
  linkLabel?: string | null
  dismissible: boolean
}

export async function getActiveAnnouncement(): Promise<AnnouncementItem | null> {
  try {
    const payload = await getPayloadClient()
    const now = Date.now()
    const result = await payload.find({
      collection: 'announcements',
      where: { published: { equals: true } },
      sort: 'order',
      limit: 20,
      depth: 0,
    })

    const doc = result.docs.find((item) => {
      const start = item.startsAt ? new Date(item.startsAt).getTime() : null
      const end = item.endsAt ? new Date(item.endsAt).getTime() : null
      if (start !== null && start > now) return false
      if (end !== null && end < now) return false
      return Boolean(item.message)
    })

    if (!doc) return null

    return {
      id: doc.id,
      message: await withMinOrder(doc.message),
      badge: doc.badge ?? null,
      tone: doc.tone === 'info' ? 'info' : 'promo',
      linkHref: doc.linkHref ?? null,
      linkLabel: doc.linkLabel ?? 'Подробнее',
      dismissible: doc.dismissible !== false,
    }
  } catch {
    return null
  }
}
