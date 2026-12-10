import type { Payload } from 'payload'

import { normalizeByPhone } from '@/shared/lib/phone-by'
import { phoneMatchKey, phonesMatch } from '@/shared/lib/phone-match'

async function findBlacklistByPhone(payload: Payload, phone: string) {
  const key = phoneMatchKey(phone)
  if (!key) return null

  const searchPart = key.slice(-9)
  const result = await payload.find({
    collection: 'blacklist',
    where: searchPart
      ? { phone: { contains: searchPart } }
      : { phone: { equals: phone } },
    limit: 20,
    depth: 0,
    overrideAccess: true,
  })

  return result.docs.find((item) => phonesMatch(String(item.phone || ''), phone)) || null
}

async function findCustomerByPhone(payload: Payload, phone: string) {
  const key = phoneMatchKey(phone)
  if (!key) return null

  const result = await payload.find({
    collection: 'customers',
    where: {
      or: [{ phoneKey: { equals: key } }, { phone: { contains: key.slice(-9) } }],
    },
    limit: 20,
    depth: 0,
    overrideAccess: true,
  })

  return (
    result.docs.find((item) => String(item.phoneKey || '') === key) ||
    result.docs.find((item) => phonesMatch(String(item.phone || ''), phone)) ||
    null
  )
}

/** Customer status → blacklist table */
export async function syncBlacklistFromCustomer(
  payload: Payload,
  customer: {
    phone: string
    name?: string | null
    status: string
    blacklistReason?: string | null
  },
): Promise<void> {
  const phone = normalizeByPhone(customer.phone) || customer.phone.trim()
  if (!phone) return

  const existing = await findBlacklistByPhone(payload, phone)

  if (customer.status === 'blacklisted') {
    const data = {
      phone,
      name: customer.name || undefined,
      reason: customer.blacklistReason || undefined,
      active: true,
    }

    if (existing) {
      await payload.update({
        collection: 'blacklist',
        id: existing.id,
        data,
        overrideAccess: true,
        depth: 0,
        context: { skipCustomerBlacklistSync: true },
      })
    } else {
      await payload.create({
        collection: 'blacklist',
        data,
        overrideAccess: true,
        depth: 0,
        context: { skipCustomerBlacklistSync: true },
      })
    }
    return
  }

  if (existing?.active) {
    await payload.update({
      collection: 'blacklist',
      id: existing.id,
      data: { active: false },
      overrideAccess: true,
      depth: 0,
      context: { skipCustomerBlacklistSync: true },
    })
  }
}

/** Blacklist table → customer status */
export async function syncCustomerFromBlacklist(
  payload: Payload,
  entry: {
    phone: string
    name?: string | null
    reason?: string | null
    active?: boolean | null
  },
): Promise<void> {
  const phone = normalizeByPhone(entry.phone) || entry.phone.trim()
  if (!phone) return

  const customer = await findCustomerByPhone(payload, phone)
  if (!customer) return

  const shouldBlacklist = Boolean(entry.active)

  if (shouldBlacklist) {
    if (customer.status === 'blacklisted' && customer.blacklistReason === entry.reason) return
    await payload.update({
      collection: 'customers',
      id: customer.id,
      data: {
        status: 'blacklisted',
        blacklistReason: entry.reason || customer.blacklistReason || null,
        ...(entry.name && !customer.name ? { name: entry.name } : {}),
      },
      overrideAccess: true,
      depth: 0,
      context: { skipBlacklistSync: true, skipCustomerStatsHook: true },
    })
    return
  }

  if (customer.status === 'blacklisted') {
    await payload.update({
      collection: 'customers',
      id: customer.id,
      data: { status: 'regular' },
      overrideAccess: true,
      depth: 0,
      context: { skipBlacklistSync: true, skipCustomerStatsHook: true },
    })
  }
}
