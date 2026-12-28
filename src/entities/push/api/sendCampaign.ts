import { lookup } from 'node:dns/promises'
import { isIPv4 } from 'node:net'

import type { Payload, Where } from 'payload'
import { sendNotification } from 'web-push'

import type { PushCampaign, PushSubscription } from '@/payload-types'
import { siteConfig } from '@/shared/config/site'
import { absoluteMediaUrl, asMedia, pickMediaUrl } from '@/shared/lib/media'

import { isAllowedPushEndpoint } from '../lib/subscription'
import { getVapidKeys } from '../lib/vapid'

const CONCURRENCY = 25

export function audienceWhere(audience: PushCampaign['audience'] | null | undefined): Where {
  if (audience === 'pwa') return { isPwa: { equals: true } }
  if (audience === 'browser') return { isPwa: { not_equals: true } }
  return {}
}

function isPrivateAddress(address: string): boolean {
  if (isIPv4(address)) {
    const [a, b] = address.split('.').map(Number)
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      a >= 224 ||
      (a === 100 && b >= 64 && b <= 127) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 198 && (b === 18 || b === 19))
    )
  }
  const lower = address.toLowerCase()
  if (lower.startsWith('::ffff:')) return isPrivateAddress(lower.slice(7))
  return lower === '::' || lower === '::1' || /^(fc|fd|fe[89ab]|ff)/.test(lower)
}

async function isPublicHost(host: string): Promise<boolean> {
  try {
    const addresses = await lookup(host, { all: true })
    return addresses.length > 0 && addresses.every(({ address }) => !isPrivateAddress(address))
  } catch {
    return false
  }
}

/** Declarative Web Push format: Safari can show it natively, other browsers read it in the service worker. */
export function buildPushPayload(campaign: PushCampaign): string {
  const target = campaign.url || '/'
  const navigate = new URL(target, siteConfig.url).toString()
  const image = absoluteMediaUrl(pickMediaUrl(asMedia(campaign.image), 'card'))
  return JSON.stringify({
    web_push: 8030,
    notification: {
      title: campaign.title,
      body: campaign.body,
      navigate,
      data: { path: target },
      lang: 'ru',
      dir: 'ltr',
      tag: `campaign-${campaign.id}`,
      icon: new URL('/pwa/icon-192.png', siteConfig.url).toString(),
      ...(image ? { image } : {}),
    },
  })
}

type Outcome = 'sent' | 'failed' | 'removed'

async function deliver(
  subscription: PushSubscription,
  body: string,
  ttl: number,
): Promise<Outcome> {
  const target = {
    endpoint: subscription.endpoint,
    keys: { p256dh: subscription.p256dh, auth: subscription.auth },
  }
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      await sendNotification(target, body, {
        vapidDetails: getVapidKeys(),
        TTL: ttl,
        urgency: 'normal',
        contentEncoding: 'aes128gcm',
        timeout: 10_000,
      })
      return 'sent'
    } catch (error) {
      const status = (error as { statusCode?: number }).statusCode
      if (status === 404 || status === 410) return 'removed'
      const retryable = !status || status === 429 || status >= 500
      if (!retryable || attempt === 1) return 'failed'
      await new Promise((resolve) => setTimeout(resolve, 800))
    }
  }
  return 'failed'
}

export async function sendPushCampaign(payload: Payload, campaign: PushCampaign) {
  const body = buildPushPayload(campaign)
  const ttl = Math.round((campaign.ttlHours || 24) * 3600)
  const { docs } = await payload.find({
    collection: 'push-subscriptions',
    where: audienceWhere(campaign.audience),
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })

  const hosts = new Map<string, Promise<boolean>>()
  const counts = { sent: 0, failed: 0, removed: 0 }
  const expired: number[] = []
  let cursor = 0

  async function worker() {
    while (cursor < docs.length) {
      const subscription = docs[cursor++]
      let outcome: Outcome = 'failed'
      if (isAllowedPushEndpoint(subscription.endpoint)) {
        const host = new URL(subscription.endpoint).hostname
        if (!hosts.has(host)) hosts.set(host, isPublicHost(host))
        if (await hosts.get(host)) outcome = await deliver(subscription, body, ttl)
      }
      counts[outcome] += 1
      if (outcome === 'removed') expired.push(subscription.id)
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, docs.length) }, worker))

  if (expired.length) {
    await payload.delete({
      collection: 'push-subscriptions',
      where: { id: { in: expired } },
      overrideAccess: true,
    })
  }

  return counts
}
