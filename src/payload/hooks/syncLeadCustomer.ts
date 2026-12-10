import type { CollectionBeforeChangeHook, CollectionAfterChangeHook } from 'payload'

import { findActiveBlacklistEntry } from '@/entities/blacklist/api/findBlacklistEntry'
import {
  refreshCustomerStats,
  upsertCustomerFromLead,
} from '@/entities/customer/api/upsertCustomer'
import { allocateOrderNumber } from '@/entities/lead/api/allocateOrderNumber'
import { normalizeByPhone } from '@/shared/lib/phone-by'

export const syncLeadCustomerBeforeChange: CollectionBeforeChangeHook = async ({
  data,
  req,
  operation,
  originalDoc,
}) => {
  if (!data?.phone) return data

  const normalized = normalizeByPhone(String(data.phone))
  if (normalized) data.phone = normalized

  try {
    const customer = await upsertCustomerFromLead(req.payload, {
      phone: String(data.phone),
      name: typeof data.name === 'string' ? data.name : null,
    })
    if (customer) data.customer = customer.id
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to upsert customer for lead' })
  }

  const hasOrderNumber = Boolean(
    (typeof data.orderNumber === 'string' && data.orderNumber.trim()) ||
      (operation === 'update' && originalDoc?.orderNumber),
  )
  if (!hasOrderNumber) {
    try {
      data.orderNumber = await allocateOrderNumber(req.payload)
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Failed to allocate lead order number' })
    }
  }

  if (operation === 'create') {
    try {
      const banned = await findActiveBlacklistEntry(req.payload, String(data.phone))
      if (banned) {
        data.status = 'spam'
      }
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Failed to check blacklist for lead' })
    }
  }

  return data
}

export const syncLeadCustomerAfterChange: CollectionAfterChangeHook = async ({
  doc,
  req,
  context,
}) => {
  if (context?.skipCustomerHook) return doc

  const customerId =
    typeof doc.customer === 'object' && doc.customer ? doc.customer.id : doc.customer

  if (!customerId) return doc

  try {
    await refreshCustomerStats(req.payload, customerId)
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to refresh customer stats' })
  }

  return doc
}
