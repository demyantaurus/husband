import { lookup } from 'node:dns/promises'
import { isIP } from 'node:net'

const MAX_BYTES = 2_000_000
const TIMEOUT_MS = 15_000
const MAX_REDIRECTS = 5

const BLOCKED_HOSTS = new Set(['localhost', 'metadata.google.internal'])

function ipv4ToInt(ip: string): number {
  return ip.split('.').reduce((acc, part) => (acc << 8) + Number(part), 0) >>> 0
}

function isPrivateIp(ip: string): boolean {
  const value = ip.toLowerCase()
  if (value === '::1' || value === '::' || value === '0.0.0.0') return true
  if (value.startsWith('fe80:') || value.startsWith('fc') || value.startsWith('fd')) return true
  if (value.startsWith('::ffff:')) return isPrivateIp(value.slice(7))

  if (!isIP(ip)) return true
  if (ip.includes(':')) return false

  const n = ipv4ToInt(ip)
  const ranges: Array<[number, number]> = [
    [ipv4ToInt('0.0.0.0'), ipv4ToInt('0.255.255.255')],
    [ipv4ToInt('10.0.0.0'), ipv4ToInt('10.255.255.255')],
    [ipv4ToInt('127.0.0.0'), ipv4ToInt('127.255.255.255')],
    [ipv4ToInt('169.254.0.0'), ipv4ToInt('169.254.255.255')],
    [ipv4ToInt('172.16.0.0'), ipv4ToInt('172.31.255.255')],
    [ipv4ToInt('192.168.0.0'), ipv4ToInt('192.168.255.255')],
  ]
  return ranges.some(([from, to]) => n >= from && n <= to)
}

export function assertPublicHttpsUrl(rawUrl: string): URL {
  let url: URL
  try {
    url = new URL(rawUrl)
  } catch {
    throw new Error('Укажите полную ссылку, начиная с https://')
  }

  if (url.protocol !== 'https:') {
    throw new Error('Можно добавить только ссылку https://')
  }

  const host = url.hostname.toLowerCase()
  if (BLOCKED_HOSTS.has(host) || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Эта ссылка недоступна для проверки')
  }

  if (isIP(host) && isPrivateIp(host)) {
    throw new Error('Эта ссылка недоступна для проверки')
  }

  return url
}

async function assertPublicHost(hostname: string): Promise<void> {
  if (isIP(hostname)) {
    if (isPrivateIp(hostname)) throw new Error('Эта ссылка недоступна для проверки')
    return
  }

  const records = await lookup(hostname, { all: true })
  if (!records.length) throw new Error('Не удалось открыть страницу')
  if (records.some((record) => isPrivateIp(record.address))) {
    throw new Error('Эта ссылка недоступна для проверки')
  }
}

export async function fetchPublicText(
  rawUrl: string,
  accept = 'text/html,application/json;q=0.9,*/*;q=0.8',
): Promise<{ url: string; body: string; contentType: string }> {
  let current = assertPublicHttpsUrl(rawUrl)

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    await assertPublicHost(current.hostname)

    const response = await fetch(current, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        Accept: accept,
        'Accept-Language': 'ru',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location')
      if (!location) throw new Error(`Страница вернула код ${response.status}`)
      current = assertPublicHttpsUrl(new URL(location, current).toString())
      continue
    }

    if (!response.ok) {
      throw new Error(`Страница вернула код ${response.status}`)
    }

    const buffer = Buffer.from(await response.arrayBuffer())
    if (buffer.byteLength > MAX_BYTES) {
      throw new Error('Страница слишком большая для проверки')
    }

    return {
      url: current.toString(),
      body: buffer.toString('utf8'),
      contentType: response.headers.get('content-type') || '',
    }
  }

  throw new Error('Слишком много перенаправлений')
}

export async function fetchPublicJson<T>(rawUrl: string): Promise<T> {
  const result = await fetchPublicText(rawUrl, 'application/json')
  try {
    return JSON.parse(result.body) as T
  } catch {
    throw new Error('Площадка вернула неожиданный ответ')
  }
}
