const VERSION = 'v4'
const PUSH_ONLY = new URL(self.location.href).searchParams.has('push-only')
const SHELL = `master-shell-${VERSION}`
const PAGES = `master-pages-${VERSION}`
const ASSETS = `master-assets-${VERSION}`
const IMAGES = `master-images-${VERSION}`
const CACHES = [SHELL, PAGES, ASSETS, IMAGES]

const OFFLINE_URL = '/offline.html'
const PRECACHE = [OFFLINE_URL, '/pwa/icon-192.png', '/pwa/icon-512.png', '/images/brand/logo.svg']
const CORE_PAGES = ['/', '/services', '/prices', '/contacts']

const MAX_PAGES = 40
const MAX_ASSETS = 400
const MAX_IMAGES = 80
const PAGE_TTL_MS = 10 * 60 * 1000
const CORE_TTL_MS = 24 * 60 * 60 * 1000
const NETWORK_TIMEOUT_MS = 6000

const isExcluded = (path) =>
  path.startsWith('/admin') || path.startsWith('/api') || path === '/sw.js'

const pageKey = (path) => new URL(path, self.location.origin).pathname

async function trim(cacheName, max, keep = []) {
  const cache = await caches.open(cacheName)
  const keys = await cache.keys()
  let excess = keys.length - max
  for (const key of keys) {
    if (excess <= 0) break
    if (keep.includes(new URL(key.url).pathname)) continue
    await cache.delete(key)
    excess -= 1
  }
}

const pendingAssets = new Map()

function cacheAsset(url, loaded) {
  if (!pendingAssets.has(url)) {
    pendingAssets.set(
      url,
      loadAsset(url, loaded).finally(() => pendingAssets.delete(url)),
    )
  }
  return pendingAssets.get(url)
}

async function loadAsset(url, loaded) {
  const cache = await caches.open(ASSETS)
  if (await cache.match(url)) return
  try {
    const response = loaded || (await fetch(url))
    if (!response.ok) return
    const path = url.split('?')[0]
    let deps = []
    if (path.endsWith('.css')) {
      const css = await response.clone().text()
      deps = [...css.matchAll(/url\(["']?([^"')]+\.woff2?)["']?\)/g)].map(
        (match) => new URL(match[1], new URL(url, self.location.origin)).pathname,
      )
    } else if (path.endsWith('.js')) {
      /* Lazy chunks are only referenced from other chunks */
      const js = await response.clone().text()
      deps = [...js.matchAll(/static\/chunks\/[\w.~-]+\.(?:js|css)/g)].map(
        (match) => `/_next/${match[0]}`,
      )
    }
    await cache.put(url, response)
    await Promise.all(
      [...new Set(deps)].filter((dep) => !pendingAssets.has(dep)).map((dep) => cacheAsset(dep)),
    )
  } catch {
    /* asset is optional */
  }
}

async function storePage(path, response) {
  const html = await response.text()
  const headers = new Headers(response.headers)
  headers.delete('content-encoding')
  headers.delete('content-length')
  headers.set('x-cached-at', String(Date.now()))

  const assets = new Set(
    [...html.matchAll(/\/_next\/static\/[^"'\\\s<>)]+/g)].map((match) =>
      match[0].replace(/&amp;/g, '&'),
    ),
  )
  await Promise.all([...assets].map((asset) => cacheAsset(asset)))

  const cache = await caches.open(PAGES)
  const key = pageKey(path)
  await cache.delete(key)
  await cache.put(key, new Response(html, { status: 200, headers }))
  await trim(PAGES, MAX_PAGES, CORE_PAGES)
  await trim(ASSETS, MAX_ASSETS)
}

const isHtml = (response) =>
  response.ok &&
  !response.redirected &&
  (response.headers.get('content-type') || '').includes('text/html')

async function warmPage(path, ttl = PAGE_TTL_MS) {
  const key = pageKey(path)
  if (isExcluded(key)) return
  const cache = await caches.open(PAGES)
  const cached = await cache.match(key)
  if (cached && Date.now() - Number(cached.headers.get('x-cached-at') || 0) < ttl) return
  try {
    const response = await fetch(key, { headers: { accept: 'text/html' } })
    if (isHtml(response)) await storePage(key, response)
  } catch {
    /* offline */
  }
}

self.addEventListener('install', (event) => {
  if (PUSH_ONLY) {
    self.skipWaiting()
    return
  }
  event.waitUntil(
    caches
      .open(SHELL)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => !CACHES.includes(key)).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (event) => {
  const data = event.data || {}
  if (data.type !== 'cache-page' || typeof data.path !== 'string') return
  event.waitUntil(
    (async () => {
      await warmPage(data.path)
      const resources = Array.isArray(data.resources) ? data.resources : []
      await Promise.all(
        resources
          .filter((url) => typeof url === 'string' && url.startsWith('/_next/static/'))
          .map((url) => cacheAsset(url)),
      )
      for (const path of CORE_PAGES) await warmPage(path, CORE_TTL_MS)
    })(),
  )
})

async function handleNavigation(event) {
  const { request } = event
  const url = new URL(request.url)
  const key = url.pathname
  const cache = await caches.open(PAGES)
  const cached = await cache.match(key)

  const network = fetch(request)
  event.waitUntil(
    network
      .then((response) => {
        if (isHtml(response) && !url.search) return storePage(key, response.clone())
      })
      .catch(() => {}),
  )

  try {
    if (!cached) return await network
    const timeout = new Promise((resolve) => setTimeout(() => resolve(cached), NETWORK_TIMEOUT_MS))
    const response = await Promise.race([network, timeout])
    return response.status >= 500 ? cached : response
  } catch {
    return cached || (await caches.match(OFFLINE_URL)) || Response.error()
  }
}

async function handleAsset(event) {
  const { request } = event
  const cache = await caches.open(ASSETS)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  if (response.ok) {
    const url = new URL(request.url)
    event.waitUntil(cacheAsset(`${url.pathname}${url.search}`, response.clone()))
  }
  return response
}

async function handleImage(event) {
  const { request } = event
  const cache = await caches.open(IMAGES)
  const cached = await cache.match(request)
  const network = fetch(request).then(async (response) => {
    if (response.ok) {
      await cache.put(request, response.clone())
      await trim(IMAGES, MAX_IMAGES)
    }
    return response
  })
  event.waitUntil(network.catch(() => {}))
  if (cached) return cached
  try {
    return await network
  } catch {
    return (await caches.match(request)) || Response.error()
  }
}

self.addEventListener('fetch', (event) => {
  if (PUSH_ONLY) return
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (isExcluded(url.pathname)) return

  if (request.mode === 'navigate') {
    const result = handleNavigation(event)
    event.respondWith(result)
    event.waitUntil(result.catch(() => {}))
    return
  }

  if (url.pathname.startsWith('/_next/static/')) {
    const result = handleAsset(event)
    event.respondWith(result)
    event.waitUntil(result.catch(() => {}))
    return
  }

  if (
    url.pathname === '/_next/image' ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/pwa/')
  ) {
    const result = handleImage(event)
    event.respondWith(result)
    event.waitUntil(result.catch(() => {}))
  }
})

function readPush(event) {
  if (!event.data) return {}
  try {
    const payload = event.data.json()
    return payload.notification || payload
  } catch {
    return { body: event.data.text() }
  }
}

function safeTarget(value) {
  try {
    const url = new URL(value || '/', self.location.origin)
    return url.protocol === 'https:' || url.origin === self.location.origin ? url.href : '/'
  } catch {
    return '/'
  }
}

self.addEventListener('push', (event) => {
  const data = readPush(event)
  const title = data.title || 'Мастер на час'
  const options = {
    body: data.body || '',
    icon: '/pwa/icon-192.png',
    badge: '/pwa/badge-96.png',
    lang: 'ru',
    dir: 'ltr',
    data: { url: safeTarget((data.data && data.data.path) || data.navigate || data.url) },
  }
  if (data.tag) options.tag = data.tag
  if (data.image) options.image = data.image

  event.waitUntil(
    self.registration.showNotification(title, options).catch(() =>
      self.registration.showNotification(title, { body: options.body, data: options.data }),
    ),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = new URL(safeTarget(event.notification.data && event.notification.data.url), self.location.origin)

  event.waitUntil(
    (async () => {
      if (target.origin === self.location.origin) {
        const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
        const client = windows.find((item) => new URL(item.url).origin === target.origin)
        if (client) {
          try {
            const focused = await client.focus()
            if (focused.url !== target.href) await focused.navigate(target.href)
            return
          } catch {
            /* fall through to a new window */
          }
        }
      }
      await self.clients.openWindow(target.href)
    })(),
  )
})

function decodeKey(value) {
  const padded = (value + '='.repeat((4 - (value.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(padded), (char) => char.charCodeAt(0))
}

self.addEventListener('pushsubscriptionchange', (event) => {
  event.waitUntil(
    (async () => {
      let subscription = event.newSubscription || (await self.registration.pushManager.getSubscription())
      if (!subscription) {
        const response = await fetch('/api/push/subscription')
        const { publicKey } = await response.json()
        subscription = await self.registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: decodeKey(publicKey),
        })
      }
      const json = subscription.toJSON()
      await fetch('/api/push/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: json.keys,
          previousEndpoint: event.oldSubscription ? event.oldSubscription.endpoint : undefined,
        }),
      })
    })(),
  )
})
