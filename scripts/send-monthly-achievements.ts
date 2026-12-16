import 'dotenv/config'

import { getPayload } from 'payload'

import config from '../src/payload.config'
import { getMonthlyAchievements } from '../src/entities/lead/api/getMonthlyAchievements'
import { notifyMonthlyAchievementsTelegram } from '../src/shared/lib/telegram'

async function main() {
  const payload = await getPayload({ config })
  const stats = await getMonthlyAchievements(payload)
  console.log('stats:', stats)

  const result = await notifyMonthlyAchievementsTelegram(stats)
  if (!result.ok) {
    console.error('FAIL:', result.error)
    process.exit(1)
  }
  console.log('OK: «Достижения» отправлены в Telegram')
}

main()
