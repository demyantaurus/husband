import type { Payload } from 'payload'

import { normalizeByPhone } from '@/shared/lib/phone-by'
import { sanitizePlainText } from '@/shared/lib/sanitize-text'

export type BotLeadInput = {
  name: string
  phone: string
  address?: string
  message?: string
}

export type BotLeadResult =
  | { ok: true; id: string | number; orderNumber?: string | null }
  | { ok: false; error: string }

export async function createLeadFromBot(
  payload: Payload,
  input: BotLeadInput,
): Promise<BotLeadResult> {
  const phone = normalizeByPhone(input.phone) || input.phone.trim()
  const name = sanitizePlainText(input.name, 80)

  if (!name) return { ok: false, error: 'Укажите имя' }
  if (!phone || phone.replace(/\D/g, '').length < 12) {
    return { ok: false, error: 'Укажите телефон Беларуси, например +375291234567' }
  }

  try {
    const lead = await payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: {
        name,
        phone,
        address: input.address ? sanitizePlainText(input.address, 200) : undefined,
        message: input.message ? sanitizePlainText(input.message, 1000) : undefined,
        orderSource: 'telegram',
        sourcePage: 'telegram',
        status: 'new',
      },
    })

    return { ok: true, id: lead.id, orderNumber: lead.orderNumber }
  } catch (error) {
    console.error('createLeadFromBot failed', error)
    return { ok: false, error: 'Не удалось создать заявку' }
  }
}

const COMMAND_PREFIX =
  /^\/(?:lead|zayavka|zajavka|заявка)(?:@[A-Za-z0-9_]+)?(?:\s+|$)/i

export function isLeadBotCommand(text: string): boolean {
  return COMMAND_PREFIX.test(text.trim())
}

export function isLeadBotHelpOnly(text: string): boolean {
  return /^\/(?:lead|zayavka|zajavka|заявка|start|help)(?:@[A-Za-z0-9_]+)?\s*$/i.test(
    text.trim(),
  )
}

/** Parse: Имя | Телефон | Адрес | Комментарий (после /lead или /заявка[@bot]) */
export function parseBotLeadLine(text: string): BotLeadInput | null {
  const cleaned = text
    .trim()
    .replace(/^\/(?:lead|zayavka|zajavka|заявка)(?:@[A-Za-z0-9_]+)?\s*/i, '')
    .trim()
  if (!cleaned) return null

  const parts = cleaned
    .split('|')
    .map((part) => part.trim())
    .filter(Boolean)

  if (parts.length < 2) return null

  return {
    name: parts[0],
    phone: parts[1],
    address: parts[2],
    message: parts.slice(3).join(' | ') || undefined,
  }
}

export const BOT_LEAD_HELP = [
  'Быстрая заявка из чата:',
  '',
  '/заявка Имя | +375291234567 | Адрес | Комментарий',
  '/lead Имя | +375291234567 | Адрес | Комментарий',
  '',
  'Пример:',
  '/заявка Иван | +375333503459 | Минск, ул. Ленина 1 | Смеситель',
  '',
  'Также можно: /zayavka …',
  '',
  'Если /заявка в группе молчит — в @BotFather откройте бота → Bot Settings → Group Privacy → Turn off.',
  'Команда /lead работает в группе и при включённой privacy.',
].join('\n')
