import type { Payload } from 'payload'

import { phoneMatchKey, phonesMatch } from '@/shared/lib/phone-match'

export type BlacklistEntry = {
  id: string | number
  phone: string
  name?: string | null
  reason?: string | null
}

export async function findActiveBlacklistEntry(
  payload: Payload,
  phone: string,
): Promise<BlacklistEntry | null> {
  const key = phoneMatchKey(phone)
  if (!key) return null

  const searchPart = key.slice(-9)
  const result = await payload.find({
    collection: 'blacklist',
    where: {
      and: [
        { active: { equals: true } },
        ...(searchPart
          ? [{ phone: { contains: searchPart } }]
          : [{ phone: { equals: phone } }]),
      ],
    },
    limit: 20,
    depth: 0,
    overrideAccess: true,
  })

  const match = result.docs.find((item) => phonesMatch(String(item.phone || ''), phone))
  if (!match) return null

  return {
    id: match.id,
    phone: String(match.phone),
    name: match.name ?? null,
    reason: match.reason ?? null,
  }
}
