import { NextResponse, type NextRequest } from 'next/server'
import { z } from 'zod'

import { removePushSubscription, savePushSubscription } from '@/entities/push/api/subscriptions'
import { pushEndpointSchema, pushSubscriptionSchema } from '@/entities/push/lib/subscription'
import { getVapidKeys } from '@/entities/push/lib/vapid'
import { getPayloadClient } from '@/shared/api/payload'
import { rateLimit } from '@/shared/lib/rate-limit'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

function guard(request: NextRequest): NextResponse | null {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  if (origin && host && URL.canParse(origin) && new URL(origin).host !== host) {
    return NextResponse.json({ ok: false }, { status: 403 })
  }
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  const limit = rateLimit(`push:${ip}`, 20, 60_000)
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false },
      { status: 429, headers: { 'Retry-After': String(limit.retryAfterSec) } },
    )
  }
  return null
}

export function GET() {
  return NextResponse.json({ publicKey: getVapidKeys().publicKey })
}

export async function POST(request: NextRequest) {
  const blocked = guard(request)
  if (blocked) return blocked

  const parsed = pushSubscriptionSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 })

  try {
    const payload = await getPayloadClient()
    await savePushSubscription(payload, parsed.data, request.headers.get('user-agent') || '')
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Failed to save push subscription', error)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const blocked = guard(request)
  if (blocked) return blocked

  const parsed = z
    .object({ endpoint: pushEndpointSchema })
    .safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 })

  try {
    const payload = await getPayloadClient()
    await removePushSubscription(payload, parsed.data.endpoint)
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Failed to remove push subscription', error)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
