import 'dotenv/config'

import { getPayload } from 'payload'

import { refreshAllCustomerStats } from '../src/entities/customer/api/upsertCustomer'
import { allocateOrderNumber } from '../src/entities/lead/api/allocateOrderNumber'
import config from '../src/payload.config'

const CRM_COLLECTIONS = [
  'customers',
  'blacklist',
  'leads',
  'reviews',
  'announcements',
] as const

async function main() {
  const payload = await getPayload({ config })

  for (const slug of CRM_COLLECTIONS) {
    const result = await payload.find({ collection: slug, limit: 1, depth: 0 })
    console.log(`ok table/${slug}: totalDocs=${result.totalDocs}`)
  }

  const leads = await payload.find({
    collection: 'leads',
    limit: 500,
    depth: 0,
    sort: 'createdAt',
  })
  console.log(`leads loaded: ${leads.docs.length}`)

  for (const lead of leads.docs) {
    const patch: Record<string, unknown> = {}
    if (!lead.orderNumber) {
      patch.orderNumber = await allocateOrderNumber(payload)
    }
    if (!lead.orderSource) {
      patch.orderSource = 'website'
    }
    if (Object.keys(patch).length === 0) {
      console.log(`lead ${lead.id} ok orderNumber=${lead.orderNumber}`)
      continue
    }

    await payload.update({
      collection: 'leads',
      id: lead.id,
      data: patch,
      overrideAccess: true,
      context: { skipTelegramHook: true, skipCustomerHook: true },
    })
    console.log(`backfilled lead ${lead.id}`, patch)
  }

  const refreshed = await refreshAllCustomerStats(payload)
  console.log(`refreshed stats for ${refreshed} customers`)
  console.log('crm schema ready')
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
