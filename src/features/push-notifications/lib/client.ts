import { isIos, isPwaMode } from '@/shared/lib/pwa'

export type PushState = 'loading' | 'unsupported' | 'ios-install' | 'denied' | 'off' | 'on'

export const PUSH_CHANGE_EVENT = 'push:change'
const SYNC_KEY = 'push-synced-at'
const SYNC_INTERVAL_MS = 24 * 60 * 60 * 1000
const ENDPOINT = '/api/push/subscription'

const SW_URL = process.env.NODE_ENV === 'production' ? '/sw.js' : '/sw.js?push-only=1'

export function isPushSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.isSecureContext &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window
  )
}

function decodeKey(value: string): Uint8Array<ArrayBuffer> {
  const padded = (value + '='.repeat((4 - (value.length % 4)) % 4))
    .replace(/-/g, '+')
    .replace(/_/g, '/')
  const raw = atob(padded)
  const bytes = new Uint8Array(raw.length)
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i)
  return bytes
}

function sameKey(subscription: PushSubscription, key: Uint8Array): boolean {
  const current = subscription.options?.applicationServerKey
  if (!current) return true
  const bytes = new Uint8Array(current)
  return bytes.length === key.length && bytes.every((byte, index) => byte === key[index])
}

async function getRegistration(): Promise<ServiceWorkerRegistration> {
  const existing = await navigator.serviceWorker.getRegistration('/')
  if (!existing) await navigator.serviceWorker.register(SW_URL, { updateViaCache: 'none' })
  return Promise.race([
    navigator.serviceWorker.ready,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error('sw-timeout')), 15_000)),
  ])
}

async function currentSubscription(): Promise<PushSubscription | null> {
  const registration = await navigator.serviceWorker.getRegistration('/')
  return registration ? registration.pushManager.getSubscription() : null
}

async function persist(subscription: PushSubscription, previousEndpoint?: string) {
  const json = subscription.toJSON()
  const response = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      endpoint: json.endpoint,
      keys: json.keys,
      isPwa: isPwaMode(),
      previousEndpoint,
    }),
  })
  if (!response.ok) throw new Error('push-save-failed')
  try {
    localStorage.setItem(SYNC_KEY, String(Date.now()))
  } catch {
    /* storage unavailable */
  }
}

let pending: Promise<PushSubscription> | null = null

function ensureSubscription(): Promise<PushSubscription> {
  pending ??= subscribeAndSave().finally(() => {
    pending = null
  })
  return pending
}

async function subscribeAndSave(): Promise<PushSubscription> {
  const registration = await getRegistration()
  const response = await fetch(ENDPOINT)
  if (!response.ok) throw new Error('push-key-failed')
  const { publicKey } = (await response.json()) as { publicKey: string }
  const key = decodeKey(publicKey)

  let subscription = await registration.pushManager.getSubscription()
  let previous: string | undefined
  if (subscription && !sameKey(subscription, key)) {
    previous = subscription.endpoint
    await subscription.unsubscribe()
    subscription = null
  }
  subscription ??= await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: key,
  })
  await persist(subscription, previous)
  return subscription
}

function requestPermission(): Promise<NotificationPermission> {
  return new Promise((resolve) => {
    const result = Notification.requestPermission(resolve) as Promise<NotificationPermission> | undefined
    result?.then(resolve, () => resolve(Notification.permission))
  })
}

function notifyChange() {
  window.dispatchEvent(new Event(PUSH_CHANGE_EVENT))
}

export async function readPushState(): Promise<PushState> {
  if (!isPushSupported()) return isIos() && !isPwaMode() ? 'ios-install' : 'unsupported'
  if (Notification.permission === 'denied') return 'denied'
  if (Notification.permission !== 'granted') return 'off'
  try {
    return (await currentSubscription()) ? 'on' : 'off'
  } catch {
    return 'off'
  }
}

/** Must be called directly from a user gesture: Safari rejects delayed permission requests. */
export async function enablePush(): Promise<PushState> {
  const permission = await requestPermission()
  if (permission !== 'granted') {
    notifyChange()
    return permission === 'denied' ? 'denied' : 'off'
  }
  try {
    await ensureSubscription()
    return 'on'
  } finally {
    notifyChange()
  }
}

export async function disablePush(): Promise<void> {
  const subscription = await currentSubscription()
  if (subscription) {
    await fetch(ENDPOINT, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ endpoint: subscription.endpoint }),
    }).catch(() => null)
    await subscription.unsubscribe()
  }
  notifyChange()
}

async function syncExistingSubscription(): Promise<void> {
  const subscription = await currentSubscription()
  if (!subscription) return
  await persist(subscription)
}

/** Keeps the stored subscription fresh after browser-side rotations and server-side recovery. */
export async function syncPush(force = false): Promise<void> {
  if (!isPushSupported() || Notification.permission !== 'granted' || !navigator.onLine) return
  try {
    const last = Number(localStorage.getItem(SYNC_KEY) || 0)
    if (!force && last > 0 && Date.now() - last < SYNC_INTERVAL_MS) return
    if (await currentSubscription()) {
      await ensureSubscription()
    }
  } catch {
    try {
      // Key rotation or subscribe path failed – still upsert if the browser already has a subscription.
      await syncExistingSubscription()
    } catch {
      /* retry on the next visit */
    }
  }
}
