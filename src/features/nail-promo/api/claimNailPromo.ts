'use server'

import { headers } from 'next/headers'

import { generatePromoCodeCandidate, normalizePromoCode } from '@/entities/promo/lib/generatePromoCode'
import { getPayloadClient } from '@/shared/api/payload'
import { rateLimit } from '@/shared/lib/rate-limit'

export type ClaimNailPromoResult =
  | {
      ok: true
      code: string
      discountPercent: number
      alreadyHad: boolean
    }
  | { ok: false; error: string }

const TOKEN_RE = /^[a-zA-Z0-9_-]{16,64}$/

export async function claimNailPromo(clientToken: string): Promise<ClaimNailPromoResult> {
  const token = String(clientToken || '').trim()
  if (!TOKEN_RE.test(token)) {
    return { ok: false, error: 'Не удалось выдать промокод. Обновите страницу.' }
  }

  const headerStore = await headers()
  const ip =
    headerStore.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headerStore.get('x-real-ip') ||
    'unknown'

  const limited = rateLimit(`nail-promo:${ip}`, 8, 60_000)
  if (!limited.ok) {
    return {
      ok: false,
      error: `Слишком много попыток. Повторите через ${limited.retryAfterSec} сек.`,
    }
  }

  try {
    const payload = await getPayloadClient()
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0 })
    const nail = settings.nailPromo

    if (nail && nail.enabled === false) {
      return { ok: false, error: 'Акция временно недоступна.' }
    }

    const discountPercent = Math.min(
      50,
      Math.max(1, Number(nail?.discountPercent) || 10),
    )

    const existing = await payload.find({
      collection: 'promo-codes',
      where: { clientToken: { equals: token } },
      limit: 1,
      depth: 0,
    })

    if (existing.docs[0]) {
      const doc = existing.docs[0]
      return {
        ok: true,
        code: String(doc.code),
        discountPercent: Number(doc.discountPercent) || discountPercent,
        alreadyHad: true,
      }
    }

    let code = ''
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const candidate = normalizePromoCode(generatePromoCodeCandidate())
      const clash = await payload.find({
        collection: 'promo-codes',
        where: { code: { equals: candidate } },
        limit: 1,
        depth: 0,
      })
      if (clash.totalDocs === 0) {
        code = candidate
        break
      }
    }

    if (!code) {
      return { ok: false, error: 'Не удалось сгенерировать код. Попробуйте ещё раз.' }
    }

    const created = await payload.create({
      collection: 'promo-codes',
      overrideAccess: true,
      data: {
        code,
        discountPercent,
        status: 'unused',
        clientToken: token,
      },
    })

    return {
      ok: true,
      code: String(created.code),
      discountPercent: Number(created.discountPercent) || discountPercent,
      alreadyHad: false,
    }
  } catch (error) {
    console.error('claimNailPromo failed', error)
    return { ok: false, error: 'Не удалось выдать промокод. Попробуйте позже.' }
  }
}
