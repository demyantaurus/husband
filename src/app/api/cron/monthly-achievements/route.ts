import { NextResponse, type NextRequest } from 'next/server'

import { getMonthlyAchievements } from '@/entities/lead/api/getMonthlyAchievements'
import { getPayloadClient } from '@/shared/api/payload'
import {
  isTelegramConfigured,
  notifyMonthlyAchievementsTelegram,
} from '@/shared/lib/telegram'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

function authorizeCron(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET
  if (!secret) return false
  return request.headers.get('authorization') === `Bearer ${secret}`
}

/**
 * Vercel Cron: 1st of each month 06:00 UTC (09:00 Europe/Minsk).
 * Reports the previous calendar month.
 */
export async function GET(request: NextRequest) {
  if (!authorizeCron(request)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }

  if (!isTelegramConfigured()) {
    return NextResponse.json(
      { ok: false, error: 'Telegram not configured' },
      { status: 503 },
    )
  }

  try {
    const payload = await getPayloadClient()
    const stats = await getMonthlyAchievements(payload)
    const telegram = await notifyMonthlyAchievementsTelegram(stats)

    if (!telegram.ok) {
      return NextResponse.json(
        { ok: false, error: telegram.error, stats },
        { status: 502 },
      )
    }

    return NextResponse.json({ ok: true, stats })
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
