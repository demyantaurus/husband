import { createECDH, hkdfSync } from 'node:crypto'

import { siteConfig } from '@/shared/config/site'

export type VapidKeys = {
  publicKey: string
  privateKey: string
  subject: string
}

let cached: VapidKeys | null = null

function deriveKeys(secret: string) {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const raw = Buffer.from(hkdfSync('sha256', secret, 'husband-web-push', `vapid-${attempt}`, 32))
    try {
      const ecdh = createECDH('prime256v1')
      ecdh.setPrivateKey(raw)
      return {
        publicKey: ecdh.getPublicKey().toString('base64url'),
        privateKey: raw.toString('base64url'),
      }
    } catch {
      /* out-of-range scalar, try the next derivation */
    }
  }
  throw new Error('Unable to derive VAPID keys')
}

function vapidSubject(): string {
  const configured = process.env.VAPID_SUBJECT?.trim()
  if (configured) return configured
  const url = siteConfig.url.replace(/\/$/, '')
  return url.startsWith('https://') ? url : 'mailto:push@example.com'
}

/** Uses explicit VAPID keys when set, otherwise derives a stable pair from PAYLOAD_SECRET. */
export function getVapidKeys(): VapidKeys {
  if (cached) return cached
  const publicKey = process.env.VAPID_PUBLIC_KEY?.trim()
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim()
  const keys =
    publicKey && privateKey
      ? { publicKey, privateKey }
      : deriveKeys(process.env.PAYLOAD_SECRET || 'dev-only-change-me-secret-min-32-chars!!')
  cached = { ...keys, subject: vapidSubject() }
  return cached
}
