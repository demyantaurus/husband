import type { Payload } from 'payload'

import { normalizePromoCode } from '@/entities/promo/lib/generatePromoCode'

export type RedeemPromoResult =
  | {
      ok: true
      promoId: number
      code: string
      discountPercent: number
    }
  | { ok: false; error: string }

/** Validate unused promo and mark it used for a lead. */
export async function redeemPromoCode(
  payload: Payload,
  rawCode: string,
  leadId: number,
): Promise<RedeemPromoResult> {
  const code = normalizePromoCode(rawCode)
  if (!code || code.length < 4 || code.length > 16) {
    return { ok: false, error: 'Некорректный промокод' }
  }

  const found = await payload.find({
    collection: 'promo-codes',
    where: { code: { equals: code } },
    limit: 1,
    depth: 0,
  })

  const doc = found.docs[0]
  if (!doc) {
    return { ok: false, error: 'Промокод не найден' }
  }

  if (doc.status === 'used') {
    return { ok: false, error: 'Этот промокод уже использован' }
  }

  await payload.update({
    collection: 'promo-codes',
    id: doc.id,
    overrideAccess: true,
    data: {
      status: 'used',
      usedAt: new Date().toISOString(),
      lead: leadId,
    },
  })

  return {
    ok: true,
    promoId: doc.id,
    code: String(doc.code),
    discountPercent: Number(doc.discountPercent) || 0,
  }
}
