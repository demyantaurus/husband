import { NextResponse, type NextRequest } from 'next/server'

import { syncExternalReviews } from '@/entities/external-review/api/syncExternalReviews'
import { getPayloadClient } from '@/shared/api/payload'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

async function adminPayload(request: NextRequest) {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: request.headers })
  return user ? payload : null
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get('origin')
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host')
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) {
    return NextResponse.json({ ok: false }, { status: 403 })
  }

  const payload = await adminPayload(request)
  if (!payload) return NextResponse.json({ ok: false }, { status: 401 })

  try {
    const result = await syncExternalReviews(payload, { trigger: 'manual' })
    return NextResponse.json({ ok: true, ...result })
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Failed to sync external reviews' })
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Не удалось проверить отзывы',
      },
      { status: 500 },
    )
  }
}
