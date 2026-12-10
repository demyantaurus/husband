import 'dotenv/config'

import { getPayload } from 'payload'

import config from '../src/payload.config'

async function main() {
  const payload = await getPayload({ config })

  const existing = await payload.find({
    collection: 'announcements',
    limit: 1,
  })

  if (existing.totalDocs > 0) {
    console.log('Announcements already exist, skip')
    return
  }

  await payload.create({
    collection: 'announcements',
    data: {
      message: 'Выезд сегодня или завтра · цену согласуем до старта работ',
      badge: 'Акция',
      tone: 'promo',
      linkHref: '/#lead',
      linkLabel: 'Оставить заявку',
      dismissible: true,
      published: true,
      order: 0,
    },
  })

  console.log('Seeded sample announcement')
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
