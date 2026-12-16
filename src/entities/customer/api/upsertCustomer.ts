import type { Payload, Where } from 'payload'

import { normalizeByPhone } from '@/shared/lib/phone-by'
import { phoneMatchKey, phonesMatch } from '@/shared/lib/phone-match'

export async function upsertCustomerFromLead(
  payload: Payload,
  input: { phone: string; name?: string | null },
): Promise<{ id: number | string } | null> {
  const phone = normalizeByPhone(input.phone) || input.phone.trim()
  if (!phone) return null

  const key = phoneMatchKey(phone)
  if (!key) return null

  const existing = await payload.find({
    collection: 'customers',
    where: {
      or: [{ phoneKey: { equals: key } }, { phone: { contains: key.slice(-9) } }],
    },
    limit: 20,
    depth: 0,
    overrideAccess: true,
  })

  const match =
    existing.docs.find((item) => String(item.phoneKey || '') === key) ||
    existing.docs.find((item) => phonesMatch(String(item.phone || ''), phone))

  const name = input.name?.trim() || undefined

  if (match) {
    const data: Record<string, unknown> = {
      phone,
      phoneKey: key,
    }
    if (name && !match.name) data.name = name

    const updated = await payload.update({
      collection: 'customers',
      id: match.id,
      data,
      overrideAccess: true,
      depth: 0,
      context: { skipCustomerStatsHook: true, skipBlacklistSync: true },
    })
    return { id: updated.id }
  }

  const created = await payload.create({
    collection: 'customers',
    data: {
      phone,
      phoneKey: key,
      name,
      status: 'regular',
      orderCount: 0,
      closedOrderCount: 0,
      reviewCount: 0,
    },
    overrideAccess: true,
    depth: 0,
    context: { skipCustomerStatsHook: true, skipBlacklistSync: true },
  })

  return { id: created.id }
}

export async function getCustomerStatus(
  payload: Payload,
  customerId: string | number | null | undefined,
): Promise<'regular' | 'vip' | 'blacklisted'> {
  if (!customerId) return 'regular'
  try {
    const customer = await payload.findByID({
      collection: 'customers',
      id: customerId,
      depth: 0,
      overrideAccess: true,
    })
    if (customer.status === 'blacklisted') return 'blacklisted'
    if (customer.status === 'vip') return 'vip'
    return 'regular'
  } catch {
    return 'regular'
  }
}

export async function refreshCustomerStats(
  payload: Payload,
  customerId: string | number,
): Promise<void> {
  const id = typeof customerId === 'string' ? Number(customerId) || customerId : customerId

  const [leads, closed, reviews] = await Promise.all([
    payload.find({
      collection: 'leads',
      where: { customer: { equals: id } },
      sort: '-createdAt',
      limit: 1000,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'leads',
      where: {
        and: [{ customer: { equals: id } }, { status: { equals: 'done' } }],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'reviews',
      where: { customer: { equals: id } },
      limit: 1000,
      depth: 0,
      overrideAccess: true,
    }),
  ])

  await payload.update({
    collection: 'customers',
    id,
    data: {
      orderCount: leads.totalDocs,
      closedOrderCount: closed.totalDocs,
      reviewCount: reviews.totalDocs,
      lastOrderAt: leads.docs[0]?.createdAt || null,
    },
    overrideAccess: true,
    depth: 0,
    context: { skipCustomerStatsHook: true },
  })
}

/** Closed (done) orders for a customer, optionally excluding one lead id. */
export async function countClosedOrdersForCustomer(
  payload: Payload,
  customerId: string | number,
  excludeLeadId?: number | null,
): Promise<number> {
  const id =
    typeof customerId === 'string' ? Number(customerId) || customerId : customerId

  const clauses: Where[] = [
    { customer: { equals: id } },
    { status: { equals: 'done' } },
  ]
  if (excludeLeadId != null) {
    clauses.push({ id: { not_equals: excludeLeadId } })
  }

  const result = await payload.find({
    collection: 'leads',
    where: { and: clauses },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  return result.totalDocs
}

export async function refreshAllCustomerStats(payload: Payload): Promise<number> {
  const customers = await payload.find({
    collection: 'customers',
    limit: 500,
    depth: 0,
    overrideAccess: true,
  })

  for (const customer of customers.docs) {
    await refreshCustomerStats(payload, customer.id)
  }

  return customers.docs.length
}
