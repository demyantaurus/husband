import type { Payload } from 'payload'

/** Human-readable unique order number, e.g. З-00042 */
export async function allocateOrderNumber(payload: Payload): Promise<string> {
  const latest = await payload.find({
    collection: 'leads',
    sort: '-id',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  const lastId = latest.docs[0]?.id
  const next = (typeof lastId === 'number' ? lastId : Number(lastId) || 0) + 1
  return `З-${String(next).padStart(5, '0')}`
}
