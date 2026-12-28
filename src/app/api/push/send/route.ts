import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'

import { audienceWhere, sendPushCampaign } from '@/entities/push/api/sendCampaign'
import { getPayloadClient } from '@/shared/api/payload'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 300

const audienceSchema = z.enum(['all', 'pwa', 'browser']).catch('all')

async function adminPayload(request: NextRequest) {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: request.headers })
  return user ? payload : null
}

export async function GET(request: NextRequest) {
  const payload = await adminPayload(request)
  if (!payload) return NextResponse.json({ ok: false }, { status: 401 })

  const audience = audienceSchema.parse(request.nextUrl.searchParams.get('audience'))
  const { totalDocs } = await payload.count({
    collection: 'push-subscriptions',
    where: audienceWhere(audience),
    overrideAccess: true,
  })
  return NextResponse.json({ ok: true, total: totalDocs })
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
    return NextResponse.json({ ok: false }, { status: 403 })
  }

  const payload = await adminPayload(request)
  if (!payload) return NextResponse.json({ ok: false }, { status: 401 })

  const parsed = z.object({ id: z.number().int().positive() }).safeParse(
    await request.json().catch(() => null),
  )
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 })

  const campaign = await payload
    .findByID({ collection: 'push-campaigns', id: parsed.data.id, depth: 1, overrideAccess: true })
    .catch(() => null)
  if (!campaign) return NextResponse.json({ ok: false, error: 'Уведомление не найдено' }, { status: 404 })
  if (campaign.status && campaign.status !== 'draft') {
    return NextResponse.json(
      { ok: false, error: 'Это уведомление уже отправлено. Создайте копию, чтобы отправить снова.' },
      { status: 409 },
    )
  }

  const { totalDocs } = await payload.count({
    collection: 'push-subscriptions',
    where: audienceWhere(campaign.audience),
    overrideAccess: true,
  })
  if (!totalDocs) {
    return NextResponse.json({ ok: false, error: 'Пока нет подписчиков' }, { status: 400 })
  }

  await payload.update({
    collection: 'push-campaigns',
    id: campaign.id,
    data: { status: 'sending' },
    overrideAccess: true,
  })

  try {
    const counts = await sendPushCampaign(payload, campaign)
    await payload.update({
      collection: 'push-campaigns',
      id: campaign.id,
      data: {
        status: 'sent',
        sentCount: counts.sent,
        failedCount: counts.failed,
        removedCount: counts.removed,
        sentAt: new Date().toISOString(),
      },
      overrideAccess: true,
    })
    return NextResponse.json({ ok: true, ...counts })
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Failed to send push campaign' })
    await payload.update({
      collection: 'push-campaigns',
      id: campaign.id,
      data: { status: 'draft' },
      overrideAccess: true,
    })
    return NextResponse.json({ ok: false, error: 'Не удалось отправить уведомление' }, { status: 500 })
  }
}
