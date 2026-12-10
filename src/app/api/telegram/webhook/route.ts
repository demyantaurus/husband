import { NextResponse } from 'next/server'

import {
  BOT_LEAD_HELP,
  createLeadFromBot,
  isLeadBotCommand,
  isLeadBotHelpOnly,
  parseBotLeadLine,
} from '@/entities/lead/api/createLeadFromBot'
import { getPayloadClient } from '@/shared/api/payload'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

type TelegramUpdate = {
  message?: {
    message_id: number
    message_thread_id?: number
    chat: { id: number | string; type?: string }
    text?: string
    from?: { id: number; username?: string }
  }
}

async function sendTelegramReply(
  chatId: number | string,
  text: string,
  threadId?: number,
) {
  const token = process.env.TELEGRAM_BOT_TOKEN
  if (!token) return

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      disable_web_page_preview: true,
      ...(threadId ? { message_thread_id: threadId } : {}),
    }),
    signal: AbortSignal.timeout(12_000),
  }).catch(() => undefined)
}

function isAllowedChat(chatId: number | string): boolean {
  const configured = process.env.TELEGRAM_CHAT_ID
  if (!configured) return false
  const allowed = new Set(
    configured
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean),
  )
  return allowed.has(String(chatId))
}

export async function POST(request: Request) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET
  if (secret) {
    const header = request.headers.get('x-telegram-bot-api-secret-token')
    if (header !== secret) {
      return NextResponse.json({ ok: false }, { status: 401 })
    }
  }

  let update: TelegramUpdate
  try {
    update = (await request.json()) as TelegramUpdate
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 })
  }

  const message = update.message
  const text = message?.text?.trim()
  if (!message || !text) {
    return NextResponse.json({ ok: true })
  }

  if (!isAllowedChat(message.chat.id)) {
    return NextResponse.json({ ok: true })
  }

  if (isLeadBotHelpOnly(text) || /^\/(?:start|help)(?:@[A-Za-z0-9_]+)?\s*$/i.test(text)) {
    await sendTelegramReply(message.chat.id, BOT_LEAD_HELP, message.message_thread_id)
    return NextResponse.json({ ok: true })
  }

  if (!isLeadBotCommand(text) && !text.includes('|')) {
    return NextResponse.json({ ok: true })
  }

  const parsed = parseBotLeadLine(text)
  if (!parsed) {
    await sendTelegramReply(
      message.chat.id,
      'Не разобрал заявку. Формат:\n/заявка Имя | Телефон | Адрес | Комментарий\nили /lead …',
      message.message_thread_id,
    )
    return NextResponse.json({ ok: true })
  }

  try {
    const payload = await getPayloadClient()
    const result = await createLeadFromBot(payload, parsed)

    if (!result.ok) {
      await sendTelegramReply(message.chat.id, `⚠️ ${result.error}`, message.message_thread_id)
      return NextResponse.json({ ok: true })
    }

    await sendTelegramReply(
      message.chat.id,
      `✅ Заявка создана: ${result.orderNumber || `#${result.id}`}\n${parsed.name}, ${parsed.phone}`,
      message.message_thread_id,
    )
  } catch (error) {
    console.error('telegram webhook lead failed', error)
    await sendTelegramReply(
      message.chat.id,
      '⚠️ Ошибка при создании заявки',
      message.message_thread_id,
    )
  }

  return NextResponse.json({ ok: true })
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    usage: '/заявка или /lead Имя | +375... | Адрес | Комментарий',
  })
}
