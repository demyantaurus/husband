import { NextResponse, type NextRequest } from 'next/server'

import { syncExternalReviews } from '@/entities/external-review/api/syncExternalReviews'
import { getPayloadClient } from '@/shared/api/payload'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
export const maxDuration = 60

function authorizeCron(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  return request.headers.get('authorization') === `Bearer ${secret}`
}

/**
 * Vercel Cron: every day 07:00 UTC (10:00 Europe/Minsk).
 * Skips work when review monitoring is disabled in admin.
 */
export async function GET(request: NextRequest) {
  if (!authorizeCron(request)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const payload = await getPayloadClient()
    const result = await syncExternalReviews(payload, { trigger: 'cron' })
    return NextResponse.json({ ok: true, ...result })
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 },
    )
  }
}
