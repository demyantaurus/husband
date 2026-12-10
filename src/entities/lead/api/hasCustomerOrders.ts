import type { Payload } from 'payload'

import { normalizeByPhone } from '@/shared/lib/phone-by'
import { phoneMatchKey, phonesMatch } from '@/shared/lib/phone-match'

/** True if there is at least one non-spam lead for this phone. */
export async function hasCustomerOrders(payload: Payload, phone: string): Promise<boolean> {
  const normalized = normalizeByPhone(phone) || phone.trim()
  const key = phoneMatchKey(normalized)
  if (!key) return false

  const searchPart = key.slice(-9)
  const result = await payload.find({
    collection: 'leads',
    where: {
      and: [
        { status: { not_equals: 'spam' } },
        ...(searchPart
          ? [{ phone: { contains: searchPart } }]
          : [{ phone: { equals: normalized } }]),
      ],
    },
    limit: 30,
    depth: 0,
    overrideAccess: true,
  })

  return result.docs.some((lead) => phonesMatch(String(lead.phone || ''), normalized))
}
