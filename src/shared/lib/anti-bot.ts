'use server'

import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { headers } from 'next/headers'

const MIN_AGE_MS = 1_200
const MAX_AGE_MS = 4 * 60 * 60 * 1000

function secret() {
  return process.env.PAYLOAD_SECRET || 'dev-form-challenge-change-me'
}

function sign(payload: string) {
  return createHmac('sha256', secret()).update(payload).digest('base64url')
}

function safeEqual(a: string, b: string) {
  try {
    const left = Buffer.from(a)
    const right = Buffer.from(b)
    return left.length === right.length && timingSafeEqual(left, right)
  } catch {
    return false
  }
}

/** Issue a signed form token for the browser. */
export async function getFormChallenge(): Promise<string> {
  const issuedAt = Date.now()
  const nonce = randomBytes(12).toString('base64url')
  const payload = `${issuedAt}.${nonce}`
  return `${payload}.${sign(payload)}`
}

type GuardOk = null
type GuardBlock = { ok: true } | { ok: false; error: string }

/**
 * Shared gate for public forms. Returns `null` if OK to proceed,
 * `{ ok: true }` for silent bot rejection, or `{ ok: false, error }` for the UI.
 */
export async function guardPublicForm(input: {
  honeypot?: unknown
  challenge?: unknown
}): Promise<GuardOk | GuardBlock> {
  if (typeof input.honeypot === 'string' && input.honeypot.trim()) {
    return { ok: true }
  }

  const token = typeof input.challenge === 'string' ? input.challenge : ''
  const parts = token.split('.')
  if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) {
    return { ok: false, error: 'Сессия формы устарела. Обновите страницу и попробуйте снова.' }
  }

  const payload = `${parts[0]}.${parts[1]}`
  if (!safeEqual(parts[2], sign(payload))) {
    return { ok: false, error: 'Сессия формы устарела. Обновите страницу и попробуйте снова.' }
  }

  const issuedAt = Number(parts[0])
  if (!Number.isFinite(issuedAt) || issuedAt <= 0) {
    return { ok: false, error: 'Сессия формы устарела. Обновите страницу и попробуйте снова.' }
  }

  const ageMs = Date.now() - issuedAt
  if (ageMs < MIN_AGE_MS) {
    return {
      ok: false,
      error: 'Слишком быстрая отправка. Подождите секунду и отправьте снова.',
    }
  }
  if (ageMs > MAX_AGE_MS) {
    return { ok: false, error: 'Сессия формы устарела. Обновите страницу и попробуйте снова.' }
  }

  const ua = (await headers()).get('user-agent')?.trim() || ''
  if (!ua || /bot|crawler|spider|curl|wget|python-requests|scrapy|httpclient|go-http-client|java\/|libwww/i.test(ua)) {
    return { ok: true }
  }

  return null
}
