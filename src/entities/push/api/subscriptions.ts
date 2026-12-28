import type { Payload } from 'payload'

import { describeUserAgent, type PushSubscriptionInput } from '../lib/subscription'

async function findByEndpoint(payload: Payload, endpoint: string) {
  const result = await payload.find({
    collection: 'push-subscriptions',
    where: { endpoint: { equals: endpoint } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return result.docs[0] ?? null
}

export async function savePushSubscription(
  payload: Payload,
  input: PushSubscriptionInput,
  userAgent: string,
) {
  const { endpoint, keys, previousEndpoint } = input
  const previous =
    previousEndpoint && previousEndpoint !== endpoint
      ? await findByEndpoint(payload, previousEndpoint)
      : null
  const existing = await findByEndpoint(payload, endpoint)

  const data = {
    endpoint,
    p256dh: keys.p256dh,
    auth: keys.auth,
    ...describeUserAgent(userAgent),
    isPwa: Boolean(input.isPwa || existing?.isPwa || previous?.isPwa),
    lastSeenAt: new Date().toISOString(),
  }

  if (existing) {
    await payload.update({
      collection: 'push-subscriptions',
      id: existing.id,
      data,
      overrideAccess: true,
    })
  } else {
    try {
      await payload.create({ collection: 'push-subscriptions', data, overrideAccess: true })
    } catch (error) {
      if (!(await findByEndpoint(payload, endpoint))) throw error
    }
  }

  if (previous) {
    await payload.delete({
      collection: 'push-subscriptions',
      id: previous.id,
      overrideAccess: true,
    })
  }
}

export async function removePushSubscription(payload: Payload, endpoint: string) {
  await payload.delete({
    collection: 'push-subscriptions',
    where: { endpoint: { equals: endpoint } },
    overrideAccess: true,
  })
}
