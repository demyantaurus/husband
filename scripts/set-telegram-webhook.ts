import 'dotenv/config'

/**
 * Registers Telegram webhook for quick lead creation from the bot chat.
 *
 * Usage:
 *   NEXT_PUBLIC_SITE_URL=https://your.domain npx tsx scripts/set-telegram-webhook.ts
 */
async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET

  if (!token) throw new Error('TELEGRAM_BOT_TOKEN is required')
  if (!siteUrl || siteUrl.includes('localhost')) {
    throw new Error('NEXT_PUBLIC_SITE_URL must be a public https URL for webhooks')
  }

  const url = new URL('/api/telegram/webhook', siteUrl).toString()
  const body: Record<string, unknown> = {
    url,
    allowed_updates: ['message'],
    drop_pending_updates: true,
  }
  if (secret) body.secret_token = secret

  const response = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = await response.json()
  console.log(data)
  console.log('webhook url:', url)
  console.log('In chat send: /заявка Имя | +375291234567 | Адрес | Комментарий')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
