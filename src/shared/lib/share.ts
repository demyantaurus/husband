import { siteConfig } from '@/shared/config/site'

export type ShareNetwork = 'telegram' | 'whatsapp' | 'viber' | 'vk'

export type SharePayload = {
  url: string
  title: string
  text: string
}

export function absoluteShareUrl(path = '/'): string {
  const base = siteConfig.url.replace(/\/$/, '')
  if (!path || path === '/') return `${base}/`
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}

export function pageShareUrl(path = '/', origin?: string): string {
  const normalized = !path || path === '/' ? '/' : path.startsWith('/') ? path : `/${path}`
  if (origin) return `${origin.replace(/\/$/, '')}${normalized === '/' ? '/' : normalized}`
  return absoluteShareUrl(normalized)
}

export function buildSharePayload(options: {
  path?: string
  url?: string
  title: string
  text?: string | null
}): SharePayload {
  const url = options.url || absoluteShareUrl(options.path || '/')
  const title = options.title.trim() || siteConfig.name
  const extra = options.text?.trim()
  const text = extra && extra !== title ? `${title}. ${extra}` : title
  return { url, title, text }
}

export function shareNetworkHref(network: ShareNetwork, payload: SharePayload): string {
  const url = encodeURIComponent(payload.url)
  const title = encodeURIComponent(payload.title)
  const text = encodeURIComponent(`${payload.text} ${payload.url}`)

  switch (network) {
    case 'telegram':
      return `https://t.me/share/url?url=${url}&text=${title}`
    case 'whatsapp':
      return `https://wa.me/?text=${text}`
    case 'viber':
      return `viber://forward?text=${text}`
    case 'vk':
      return `https://vk.com/share.php?url=${url}&title=${title}`
  }
}

export const SHARE_NETWORKS: Array<{ id: ShareNetwork; label: string }> = [
  { id: 'telegram', label: 'Telegram' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'viber', label: 'Viber' },
  { id: 'vk', label: 'ВКонтакте' },
]
