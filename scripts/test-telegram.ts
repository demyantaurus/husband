import 'dotenv/config'

import { sendTelegramMessage } from '../src/shared/lib/telegram'

async function main() {
  const result = await sendTelegramMessage('✅ Тест Telegram из проекта «Мастер на час»')
  if (!result.ok) {
    console.error('FAIL:', result.error)
    process.exit(1)
  }
  console.log('OK: сообщение отправлено')
}

main()
