import { z } from 'zod'

const base64url = z
  .string()
  .min(8)
  .max(256)
  .regex(/^[A-Za-z0-9_-]+=*$/)

/** Push services are public HTTPS hosts; reject anything that could reach internal networks. */
export function isAllowedPushEndpoint(value: string): boolean {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  if (url.protocol !== 'https:' || url.username || url.password) return false
  if (url.port && url.port !== '443') return false
  const host = url.hostname.toLowerCase()
  if (!host.includes('.') || host.endsWith('.')) return false
  if (host.startsWith('[') || /^[\d.]+$/.test(host)) return false
  if (/(^|\.)(localhost|local|internal|lan|home|corp|test|invalid)$/.test(host)) return false
  return true
}

export const pushEndpointSchema = z.string().max(2048).refine(isAllowedPushEndpoint)

export const pushSubscriptionSchema = z.object({
  endpoint: pushEndpointSchema,
  keys: z.object({ p256dh: base64url, auth: base64url }),
  isPwa: z.boolean().optional(),
  previousEndpoint: pushEndpointSchema.optional(),
})

export type PushSubscriptionInput = z.infer<typeof pushSubscriptionSchema>

export function describeUserAgent(ua: string): { os: string; browser: string } {
  const os = /iPhone|iPad|iPod/i.test(ua)
    ? 'iOS'
    : /Android/i.test(ua)
      ? 'Android'
      : /Windows/i.test(ua)
        ? 'Windows'
        : /CrOS/i.test(ua)
          ? 'ChromeOS'
          : /Mac OS X|Macintosh/i.test(ua)
            ? 'macOS'
            : /Linux/i.test(ua)
              ? 'Linux'
              : 'Другая'

  const browsers: [RegExp, string][] = [
    [/YaBrowser|YaSearchBrowser/i, 'Яндекс Браузер'],
    [/Edg(e|A|iOS)?\//i, 'Edge'],
    [/OPR\/|Opera/i, 'Opera'],
    [/SamsungBrowser/i, 'Samsung Internet'],
    [/Firefox|FxiOS/i, 'Firefox'],
    [/Chrome|CriOS|Chromium/i, 'Chrome'],
    [/Safari/i, 'Safari'],
  ]
  const browser = browsers.find(([pattern]) => pattern.test(ua))?.[1] ?? 'Другой'
  return { os, browser }
}
