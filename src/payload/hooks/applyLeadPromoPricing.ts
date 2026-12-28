import {
  APIError,
  type CollectionAfterChangeHook,
  type CollectionBeforeChangeHook,
  type Payload,
} from 'payload'

import { countClosedOrdersForCustomer } from '@/entities/customer/api/upsertCustomer'
import {
  calcDiscountAmount,
  calcFinalAmount,
} from '@/entities/promo/lib/calcDiscount'
import { normalizePromoCode } from '@/entities/promo/lib/generatePromoCode'
import {
  resolveLoyaltyDiscountPercent,
  type LoyaltyTier,
} from '@/entities/promo/lib/loyaltyDiscount'
import { PWA_DISCOUNT_PERCENT } from '@/shared/lib/pwa'

type PromoDoc = {
  id: number
  code: string
  discountPercent: number
  status?: string | null
  lead?: number | { id: number } | null
  orderNumber?: string | null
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

/** Promo already reserved/used by another lead → one code = one order. */
function assertPromoAvailableForLead(promo: PromoDoc, leadId: number | null) {
  const attachedLeadId = promoLeadId(promo)
  if (attachedLeadId != null && leadId != null && attachedLeadId === leadId) {
    return
  }
  if (attachedLeadId != null && (leadId == null || attachedLeadId !== leadId)) {
    throw new APIError(
      `Промокод ${promo.code} уже привязан к другой заявке`,
      400,
      undefined,
      true,
    )
  }
  if (promo.status === 'used') {
    throw new APIError(
      `Промокод ${promo.code} уже использован`,
      400,
      undefined,
      true,
    )
  }
}

async function releasePromoIfUnused(
  payload: Payload,
  promoId: number,
  leadId: number,
) {
  try {
    const promo = await findPromoById(payload, promoId)
    if (!promo) return
    if (promoLeadId(promo) !== leadId) return
    if (promo.status === 'used') return

    await payload.update({
      collection: 'promo-codes',
      id: promoId,
      overrideAccess: true,
      data: {
        lead: null,
        orderNumber: null,
        status: 'unused',
        usedAt: null,
      },
      context: { skipPromoHook: true },
    })
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Failed to release promo from lead' })
  }
}

async function resolveLoyaltyPercentForLead(
  payload: Payload,
  customerId: number | null,
  leadId: number | null,
): Promise<number> {
  if (customerId == null) return 0

  try {
    const settings = await payload.findGlobal({
      slug: 'site-settings',
      depth: 0,
      overrideAccess: true,
    })
    const loyalty = settings?.loyaltyDiscount as
      | { enabled?: boolean | null; tiers?: LoyaltyTier[] | null }
      | null
      | undefined

    if (!loyalty?.enabled) return 0

    const closed = await countClosedOrdersForCustomer(payload, customerId, leadId)
    return resolveLoyaltyDiscountPercent(closed, loyalty.tiers)
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Failed to resolve loyalty discount' })
    return 0
  }
}

function applyEffectiveDiscount(
  data: Record<string, unknown>,
  promoPercent: number,
  loyaltyPercent: number,
  pwaPercent: number,
) {
  const promoPct = Math.max(0, Number(promoPercent) || 0)
  const loyaltyPct = Math.max(0, Number(loyaltyPercent) || 0)
  const pwaPct = Math.max(0, Number(pwaPercent) || 0)
  const effective = Math.max(promoPct, loyaltyPct, pwaPct)

  data.loyaltyDiscountPercent = loyaltyPct
  data.discountPercent = effective

  if (effective <= 0) {
    data.discountSource = 'none'
  } else if (promoPct === effective) {
    data.discountSource = 'promo'
  } else if (loyaltyPct === effective) {
    data.discountSource = 'loyalty'
  } else {
    data.discountSource = 'pwa'
  }
}

/**
 * Attach promo to lead, apply loyalty tiers, recalculate discount / final price.
 * Promo is reserved on attach; marked used when lead status → done.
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

  const customerId =
    relationId(data.customer) ??
    (operation === 'update' ? relationId(originalDoc?.customer) : null)

  const codeFromData =
    typeof data.promoCode === 'string' ? normalizePromoCode(data.promoCode) : null
  const codeFromOriginal =
    typeof originalDoc?.promoCode === 'string'
      ? normalizePromoCode(originalDoc.promoCode)
      : ''
  const rawCode =
    codeFromData !== null ? codeFromData : operation === 'update' ? codeFromOriginal : ''

  const clearingPromo =
    data.promoCode === '' ||
    data.promoCode === null ||
    data.promo === null

  const previousPromoId = relationId(originalDoc?.promo)
  let promoPercent = 0

  if (clearingPromo && !rawCode) {
    data.promo = null
    data.promoCode = null
    if (previousPromoId != null && leadId != null) {
      await releasePromoIfUnused(payload, previousPromoId, leadId)
    }
  } else {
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

    if (rawCode && !promo) {
      throw new APIError(
        `Промокод ${rawCode} не найден`,
        400,
        undefined,
        true,
      )
    }

    if (promo) {
      assertPromoAvailableForLead(promo, leadId)

      if (previousPromoId != null && previousPromoId !== promo.id && leadId != null) {
        await releasePromoIfUnused(payload, previousPromoId, leadId)
      }

      data.promoCode = promo.code
      data.promo = promo.id
      promoPercent = Number(promo.discountPercent) || 0

      if (leadId != null) {
        const orderNumber =
          (typeof data.orderNumber === 'string' && data.orderNumber) ||
          (typeof originalDoc?.orderNumber === 'string' && originalDoc.orderNumber) ||
          null

        try {
          await payload.update({
            collection: 'promo-codes',
            id: promo.id,
            overrideAccess: true,
            data: {
              lead: leadId,
              orderNumber,
              status: promo.status === 'used' ? 'used' : 'unused',
            },
            context: { skipPromoHook: true },
          })
        } catch (error) {
          payload.logger.error({ err: error, msg: 'Failed to link promo to lead' })
        }
      }
    }
  }

  const loyaltyPercent = await resolveLoyaltyPercentForLead(payload, customerId, leadId)
  const orderSource = data.orderSource ?? originalDoc?.orderSource
  const pwaPercent = orderSource === 'pwa' ? PWA_DISCOUNT_PERCENT : 0
  applyEffectiveDiscount(data, promoPercent, loyaltyPercent, pwaPercent)

  const discountPercent = Number(data.discountPercent) || 0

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
        data.discountAmount = calcDiscountAmount(basePrice, discountPercent)
        data.finalAmount = calcFinalAmount(basePrice, discountPercent)
      }
    }
  }

  return data
}

/** After create: bind lead + order number to promo (still unused until lead is done). */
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

  const payload = req.payload
  const leadId = Number(doc.id)

  try {
    const promo = await findPromoById(payload, promoId)
    if (!promo) return doc

    const attached = promoLeadId(promo)
    if (attached != null && attached !== leadId) {
      payload.logger.error({
        msg: 'Promo already linked to another lead on create; clearing from this lead',
        promoId,
        attached,
        leadId,
      })
      await payload.update({
        collection: 'leads',
        id: leadId,
        overrideAccess: true,
        data: {
          promo: null,
          promoCode: null,
          discountPercent: 0,
          discountAmount: null,
          finalAmount:
            doc.quotedPrice != null && Number.isFinite(Number(doc.quotedPrice))
              ? Number(doc.quotedPrice)
              : null,
        },
        context: { skipPromoHook: true, skipTelegramHook: true, skipHistoryHook: true },
      })
      return doc
    }

    await payload.update({
      collection: 'promo-codes',
      id: promoId,
      overrideAccess: true,
      data: {
        lead: leadId,
        orderNumber: doc.orderNumber || null,
        status: 'unused',
        usedAt: null,
      },
      context: { skipPromoHook: true },
    })
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Failed to link promo to new lead' })
  }

  return doc
}

/** When lead is closed (done), mark linked promo as used. */
export const markPromoUsedOnLeadDone: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  req,
  context,
}) => {
  if (context?.skipPromoHook) return doc
  if (doc.status !== 'done') return doc
  if (previousDoc?.status === 'done') return doc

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
        orderNumber: doc.orderNumber || null,
      },
      context: { skipPromoHook: true },
    })
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to mark promo used on lead done' })
  }

  return doc
}
