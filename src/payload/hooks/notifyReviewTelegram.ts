import type { CollectionAfterChangeHook } from 'payload'

import { notifyReviewTelegram } from '@/shared/lib/telegram'

export const notifyReviewTelegramHook: CollectionAfterChangeHook = async ({
  doc,
  req,
  operation,
  previousDoc,
}) => {
  const shouldSendOnCreate = operation === 'create'
  const shouldResend =
    operation === 'update' && Boolean(doc.resendTelegram) && !Boolean(previousDoc?.resendTelegram)

  if (!shouldSendOnCreate && !shouldResend) {
    return doc
  }

  const customerId =
    typeof doc.customer === 'object' && doc.customer ? doc.customer.id : doc.customer

  const result = await notifyReviewTelegram({
    id: doc.id,
    authorName: doc.authorName,
    phone: doc.phone,
    rating: doc.rating,
    text: doc.text,
    location: doc.location,
    sourcePage: doc.sourcePage,
    published: Boolean(doc.published),
    customerId: customerId || null,
  })

  try {
    await req.payload.update({
      collection: 'reviews',
      id: doc.id,
      overrideAccess: true,
      data: {
        resendTelegram: false,
        telegramSentAt: result.ok ? new Date().toISOString() : doc.telegramSentAt || null,
        telegramError: result.ok ? null : result.error,
      },
      context: {
        skipTelegramHook: true,
        skipCustomerHook: true,
      },
    })
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'Failed to persist telegram status on review' })
  }

  return doc
}
