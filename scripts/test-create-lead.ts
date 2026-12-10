import 'dotenv/config'

import { getPayload } from 'payload'

import config from '../src/payload.config'

async function main() {
  console.log('init payload...')
  const payload = await getPayload({ config })
  console.log('payload ready, creating lead...')

  const lead = await payload.create({
    collection: 'leads',
    overrideAccess: true,
    data: {
      name: 'Тест заявки',
      phone: '+375291234567',
      orderSource: 'website',
      status: 'new',
      message: 'проверка',
    },
    context: { skipTelegramHook: true, skipCustomerHook: true },
  })

  console.log('CREATED', lead.id, lead.orderNumber, lead.customer)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('CREATE_FAILED', error)
    process.exit(1)
  })
