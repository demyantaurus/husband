import { cache } from 'react'

import { cmsCache, CMS_TAGS } from '@/shared/api/cms-cache'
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

type AnnouncementDoc = {
  id: string | number
  message: string
  badge?: string | null
  tone?: string | null
  linkHref?: string | null
  linkLabel?: string | null
  dismissible?: boolean | null
  startsAt?: string | null
  endsAt?: string | null
}

async function loadPublishedAnnouncements(): Promise<AnnouncementDoc[]> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'announcements',
    where: { published: { equals: true } },
    sort: 'order',
    limit: 20,
    depth: 0,
  })

  return result.docs.map((item) => ({
    id: item.id,
    message: item.message,
    badge: item.badge ?? null,
    tone: item.tone ?? null,
    linkHref: item.linkHref ?? null,
    linkLabel: item.linkLabel ?? null,
    dismissible: item.dismissible,
    startsAt: item.startsAt ?? null,
    endsAt: item.endsAt ?? null,
  }))
}

export const getActiveAnnouncement = cache(async (): Promise<AnnouncementItem | null> => {
  try {
    const docs = await cmsCache(loadPublishedAnnouncements, ['announcements'], [
      CMS_TAGS.announcements,
    ])
    const now = Date.now()
    const doc = docs.find((item) => {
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
})
