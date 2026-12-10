import { NextResponse } from 'next/server'

import { getPayloadClient } from '@/shared/api/payload'
import { isTelegramConfigured } from '@/shared/lib/telegram'

export const dynamic = 'force-dynamic'

export async function GET() {
  let db = false

  try {
    const payload = await getPayloadClient()
    await payload.find({ collection: 'users', limit: 1, overrideAccess: true })
    db = true
  } catch {
    db = false
  }

  const ok = db
  return NextResponse.json(
    {
      ok,
      db,
      telegramConfigured: isTelegramConfigured(),
      time: new Date().toISOString(),
    },
    { status: ok ? 200 : 503 },
  )
}
