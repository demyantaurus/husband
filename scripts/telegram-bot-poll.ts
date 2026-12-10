import 'dotenv/config'

import {
  BOT_LEAD_HELP,
  createLeadFromBot,
  isLeadBotCommand,
  isLeadBotHelpOnly,
  parseBotLeadLine,
} from '../src/entities/lead/api/createLeadFromBot'
import { getPayload } from 'payload'
import config from '../src/payload.config'

/**
 * Local/dev long-poll for group leads.
 * Run: npx tsx scripts/telegram-bot-poll.ts
 *
 * Важно: в группе используйте /lead (латиница).
 * Кириллическая /заявка часто не доходит из‑за Privacy Mode.
 */

async function api(method: string, body?: Record<string, unknown>) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  if (!token) throw new Error('TELEGRAM_BOT_TOKEN missing')
  const response = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })
  return response.json() as Promise<{ ok: boolean; result?: unknown; description?: string }>
}

async function reply(
  chatId: number | string,
  text: string,
  threadId?: number,
) {
  await api('sendMessage', {
    chat_id: chatId,
    text,
    disable_web_page_preview: true,
    ...(threadId ? { message_thread_id: threadId } : {}),
  })
}

function allowedChatIds(): Set<string> {
  const raw = process.env.TELEGRAM_CHAT_ID || ''
  return new Set(
    raw
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean),
  )
}

async function main() {
  const chats = allowedChatIds()
  if (chats.size === 0) throw new Error('TELEGRAM_CHAT_ID missing')

  await api('deleteWebhook', { drop_pending_updates: false })
  await api('setMyCommands', {
    commands: [
      { command: 'lead', description: 'Создать заявку: Имя | Телефон | Адрес | Комментарий' },
      { command: 'zayavka', description: 'Создать заявку (то же, что /lead)' },
      { command: 'help', description: 'Формат заявки' },
    ],
  })

  const payload = await getPayload({ config })
  let offset = 0
  console.log('Polling Telegram for /заявка and /lead … allowed chats:', [...chats].join(', '))
  console.log('Commands: /заявка …  or  /lead …  (same format)')

  for (;;) {
    const data = await api('getUpdates', {
      offset,
      timeout: 25,
      allowed_updates: ['message'],
    })
    if (!data.ok || !Array.isArray(data.result)) {
      console.error(data.description || data)
      await new Promise((r) => setTimeout(r, 2000))
      continue
    }

    for (const update of data.result as Array<{
      update_id: number
      message?: {
        chat: { id: number | string; title?: string; type?: string }
        text?: string
        message_thread_id?: number
      }
    }>) {
      offset = update.update_id + 1
      const message = update.message
      const text = message?.text?.trim()
      if (!message || !text) continue

      const chatKey = String(message.chat.id)
      if (!chats.has(chatKey)) {
        console.log(
          `skip chat ${chatKey} (${message.chat.title || message.chat.type || 'unknown'}) – not in TELEGRAM_CHAT_ID`,
        )
        continue
      }

      if (isLeadBotHelpOnly(text) || /^\/(?:start|help)(?:@[A-Za-z0-9_]+)?\s*$/i.test(text)) {
        await reply(message.chat.id, BOT_LEAD_HELP, message.message_thread_id)
        continue
      }

      if (!isLeadBotCommand(text) && !text.includes('|')) continue

      const parsed = parseBotLeadLine(text)
      if (!parsed) {
        await reply(
          message.chat.id,
          'Формат: /заявка Имя | Телефон | Адрес | Комментарий\nили /lead …',
          message.message_thread_id,
        )
        continue
      }

      console.log('creating lead from bot:', parsed.name, parsed.phone)
      const result = await createLeadFromBot(payload, parsed)
      if (!result.ok) {
        await reply(message.chat.id, `⚠️ ${result.error}`, message.message_thread_id)
        continue
      }
      await reply(
        message.chat.id,
        `✅ Заявка ${result.orderNumber || `#${result.id}`}: ${parsed.name}, ${parsed.phone}`,
        message.message_thread_id,
      )
    }
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
