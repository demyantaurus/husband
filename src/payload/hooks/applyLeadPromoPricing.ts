import type {
  CollectionAfterChangeHook,
  CollectionBeforeChangeHook,
  Payload,
} from 'payload'

import {
  calcDiscountAmount,
  calcFinalAmount,
} from '@/entities/promo/lib/calcDiscount'
import { normalizePromoCode } from '@/entities/promo/lib/generatePromoCode'

type PromoDoc = {
  id: number
  code: string
  discountPercent: number
  status?: string | null
  lead?: number | { id: number } | null
}

function promoLeadId(promo: PromoDoc): number | null {
  if (promo.lead == null) return null
  return typeof promo.lead === 'object' ? Number(promo.lead.id) : Number(promo.lead)
}

function relationId(value: unknown): number | null {
  if (value == null || value === '') return null
  if (typeof value === 'object' && value !== null && 'id' in value) {
    const id = Number((value as { id: unknown }).id)
    return Number.isFinite(id) ? id : null
  }
  const id = Number(value)
  return Number.isFinite(id) ? id : null
}

async function findPromoByCode(payload: Payload, code: string): Promise<PromoDoc | null> {
  const found = await payload.find({
    collection: 'promo-codes',
    where: { code: { equals: code } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return (found.docs[0] as PromoDoc | undefined) ?? null
}

async function findPromoById(payload: Payload, id: number): Promise<PromoDoc | null> {
  try {
    return (await payload.findByID({
      collection: 'promo-codes',
      id,
      depth: 0,
      overrideAccess: true,
    })) as PromoDoc
  } catch {
    return null
  }
}

/**
 * Attach promo to lead and recalculate discount / final price from quotedPrice.
 */
export const applyLeadPromoPricing: CollectionBeforeChangeHook = async ({
  data,
  req,
  operation,
  originalDoc,
  context,
}) => {
  if (context?.skipPromoHook) return data
  if (!data) return data

  const payload = req.payload
  const leadId =
    operation === 'update' && originalDoc?.id != null ? Number(originalDoc.id) : null

  const codeFromData =
    typeof data.promoCode === 'string' ? normalizePromoCode(data.promoCode) : null
  const codeFromOriginal =
    typeof originalDoc?.promoCode === 'string'
      ? normalizePromoCode(originalDoc.promoCode)
      : ''
  const rawCode =
    codeFromData !== null ? codeFromData : operation === 'update' ? codeFromOriginal : ''

  const incomingPromoId =
    data.promo !== undefined ? relationId(data.promo) : relationId(originalDoc?.promo)

  let promo: PromoDoc | null = null

  try {
    if (rawCode) {
      promo = await findPromoByCode(payload, rawCode)
    } else if (incomingPromoId != null) {
      promo = await findPromoById(payload, incomingPromoId)
    }
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Failed to resolve promo for lead' })
  }

  if (promo) {
    const attachedToOther =
      promo.status === 'used' &&
      promoLeadId(promo) != null &&
      leadId != null &&
      promoLeadId(promo) !== leadId

    const alreadyOurs =
      relationId(originalDoc?.promo) === promo.id ||
      normalizePromoCode(String(originalDoc?.promoCode || '')) === promo.code

    if (attachedToOther && !alreadyOurs) {
      data.promoCode = promo.code
      data.promo = null
      data.discountPercent = 0
      data.discountAmount = 0
      const base = Number(data.quotedPrice ?? originalDoc?.quotedPrice)
      if (Number.isFinite(base) && base >= 0) {
        data.finalAmount = calcFinalAmount(base, 0)
      }
      return data
    }

    data.promoCode = promo.code
    data.promo = promo.id
    data.discountPercent = Number(promo.discountPercent) || 0

    const needsMark =
      promo.status !== 'used' ||
      promoLeadId(promo) == null ||
      (leadId != null && promoLeadId(promo) !== leadId)

    if (needsMark && leadId != null) {
      try {
        await payload.update({
          collection: 'promo-codes',
          id: promo.id,
          overrideAccess: true,
          data: {
            status: 'used',
            usedAt: new Date().toISOString(),
            lead: leadId,
          },
          context: { skipPromoHook: true },
        })
      } catch (error) {
        payload.logger.error({ err: error, msg: 'Failed to mark promo used for lead' })
      }
    }
  } else if (data.promoCode === '' || data.promoCode === null) {
    data.promo = null
    data.discountPercent = 0
  } else if (data.discountPercent == null && originalDoc?.discountPercent != null) {
    data.discountPercent = originalDoc.discountPercent
  }

  const discountPercent = Number(
    data.discountPercent ?? originalDoc?.discountPercent ?? 0,
  )

  // Always recompute money fields from the effective base price + %.
  if (data.quotedPrice === null) {
    data.discountAmount = null
    data.finalAmount = null
  } else {
    const baseRaw =
      data.quotedPrice !== undefined ? data.quotedPrice : originalDoc?.quotedPrice
    if (baseRaw == null || baseRaw === '') {
      data.discountAmount = null
      data.finalAmount = null
    } else {
      const basePrice = Number(baseRaw)
      if (Number.isFinite(basePrice) && basePrice >= 0) {
        data.discountAmount = calcDiscountAmount(basePrice, discountPercent || 0)
        data.finalAmount = calcFinalAmount(basePrice, discountPercent || 0)
      }
    }
  }

  return data
}

/** After create: link promo.lead to the new lead id. */
export const linkPromoAfterLeadCreate: CollectionAfterChangeHook = async ({
  doc,
  req,
  operation,
  context,
}) => {
  if (context?.skipPromoHook) return doc
  if (operation !== 'create') return doc
  const promoId = relationId(doc.promo)
  if (promoId == null) return doc

  try {
    await req.payload.update({
      collection: 'promo-codes',
      id: promoId,
      overrideAccess: true,
      data: {
        status: 'used',
        usedAt: new Date().toISOString(),
        lead: doc.id,
      },
      context: { skipPromoHook: true },
    })
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to link promo to new lead' })
  }

  return doc
}
