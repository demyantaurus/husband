import type {
  CollectionAfterChangeHook,
  CollectionAfterOperationHook,
} from 'payload'

import { findActiveBlacklistEntry } from '@/entities/blacklist/api/findBlacklistEntry'
import { getCustomerStatus } from '@/entities/customer/api/upsertCustomer'
import { phoneMatchKey, phonesMatch } from '@/shared/lib/phone-match'
import {
  notifyLeadTelegram,
  type LeadOrderHistoryItem,
  type LeadTelegramPayload,
} from '@/shared/lib/telegram'

export type LeadTelegramPersist = {
  leadId: number
  resendTelegram: boolean
  telegramSentAt: string | null | undefined
  telegramError: string | null | undefined
  result: { ok: boolean; error?: string }
}

const TELEGRAM_PERSIST_KEY = 'leadTelegramPersist'

export const notifyLeadTelegramHook: CollectionAfterChangeHook = async ({
  doc,
  req,
  operation,
  previousDoc,
}) => {
  const shouldSendOnCreate = operation === 'create'
  const shouldResend =
    operation === 'update' && Boolean(doc.resendTelegram) && !Boolean(previousDoc?.resendTelegram)

  if (!shouldSendOnCreate && !shouldResend) {
    return doc
  }

  if (req.context?.skipTelegramHook) return doc

  let serviceTitle: string | null = null
  if (doc.service) {
    if (typeof doc.service === 'object' && doc.service?.title) {
      serviceTitle = String(doc.service.title)
    } else {
      try {
        const service = await req.payload.findByID({
          collection: 'services',
          id: typeof doc.service === 'object' ? doc.service.id : doc.service,
          depth: 0,
        })
        serviceTitle = service.title
      } catch {
        serviceTitle = null
      }
    }
  }

  const photoCount = Array.isArray(doc.photos) ? doc.photos.length : 0
  const customerId =
    typeof doc.customer === 'object' && doc.customer ? doc.customer.id : doc.customer

  let previousOrders: LeadOrderHistoryItem[] = []
  try {
    const needle = phoneMatchKey(String(doc.phone || ''))
    const searchPart = needle.slice(-9)
    const history = await req.payload.find({
      collection: 'leads',
      where: {
        and: [
          { id: { not_equals: doc.id } },
          ...(searchPart
            ? [{ phone: { contains: searchPart } }]
            : [{ phone: { equals: String(doc.phone) } }]),
        ],
      },
      sort: '-createdAt',
      limit: 50,
      depth: 0,
    })

    previousOrders = history.docs
      .filter((item) => phonesMatch(String(item.phone || ''), String(doc.phone || '')))
      .map((item) => ({
        id: item.id,
        orderNumber: item.orderNumber || null,
        createdAt: item.createdAt,
        status: String(item.status || 'new'),
      }))
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to load lead history for Telegram' })
  }

  let customerStatus: LeadTelegramPayload['customerStatus'] = 'regular'
  let blacklistReason: string | null = null

  try {
    const banned = await findActiveBlacklistEntry(req.payload, String(doc.phone || ''))
    if (banned) {
      customerStatus = 'blacklisted'
      blacklistReason = banned.reason || null
    } else {
      const status = await getCustomerStatus(req.payload, customerId)
      customerStatus = status
    }
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to resolve customer status for Telegram' })
  }

  let assigneeName: string | null = null
  if (doc.assignee) {
    if (typeof doc.assignee === 'object') {
      assigneeName =
        (doc.assignee as { name?: string | null; email?: string | null }).name ||
        (doc.assignee as { email?: string | null }).email ||
        null
    } else {
      try {
        const master = await req.payload.findByID({
          collection: 'users',
          id: doc.assignee,
          depth: 0,
        })
        assigneeName = master.name || master.email || null
      } catch {
        assigneeName = null
      }
    }
  }

  try {
    const result = await notifyLeadTelegram({
      id: doc.id,
      orderNumber: doc.orderNumber || null,
      name: doc.name,
      phone: doc.phone,
      address: doc.address,
      message: doc.message,
      sourcePage: doc.sourcePage,
      serviceTitle,
      photoCount,
      promoCode: doc.promoCode || null,
      discountPercent: doc.discountPercent ?? null,
      quotedPrice: doc.quotedPrice ?? null,
      discountAmount: doc.discountAmount ?? null,
      finalAmount: doc.finalAmount ?? null,
      assigneeName,
      previousOrders,
      customerStatus,
      blacklistReason,
    })

    const persist: LeadTelegramPersist = {
      leadId: Number(doc.id),
      resendTelegram: false,
      telegramSentAt: result.ok ? new Date().toISOString() : doc.telegramSentAt || null,
      telegramError: result.ok ? null : result.error,
      result,
    }
    req.context = { ...req.context, [TELEGRAM_PERSIST_KEY]: persist }
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to send lead Telegram notification' })
  }

  return doc
}

/** Runs after the update transaction commits — avoids nested lead updates inside afterChange. */
export const persistLeadTelegramAfterOperation: CollectionAfterOperationHook<'leads'> = async ({
  req,
  operation,
  result,
}) => {
  const pending = req.context?.[TELEGRAM_PERSIST_KEY] as LeadTelegramPersist | undefined
  if (!pending) return result
  if (operation !== 'create' && operation !== 'update' && operation !== 'updateByID') {
    return result
  }

  try {
    await req.payload.update({
      collection: 'leads',
      id: pending.leadId,
      overrideAccess: true,
      depth: 0,
      data: {
        resendTelegram: pending.resendTelegram,
        telegramSentAt: pending.telegramSentAt,
        telegramError: pending.telegramError,
      },
      context: {
        skipTelegramHook: true,
        skipCustomerHook: true,
        skipHistoryHook: true,
        skipPromoHook: true,
      },
    })
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to persist lead Telegram status' })
  } finally {
    if (req.context?.[TELEGRAM_PERSIST_KEY]) {
      const next = { ...req.context }
      delete next[TELEGRAM_PERSIST_KEY]
      req.context = next
    }
  }

  return result
}