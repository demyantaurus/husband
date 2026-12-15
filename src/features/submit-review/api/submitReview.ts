'use server'

import { headers } from 'next/headers'

import { upsertCustomerFromLead } from '@/entities/customer/api/upsertCustomer'
import { hasCustomerOrders } from '@/entities/lead/api/hasCustomerOrders'
import { getPayloadClient } from '@/shared/api/payload'
import { guardPublicForm } from '@/shared/lib/anti-bot'
import { rateLimit } from '@/shared/lib/rate-limit'
import { sanitizePlainText } from '@/shared/lib/sanitize-text'

import { reviewSchema } from '../model/schema'

export type SubmitReviewResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> }

const NO_ORDER_MESSAGE =
  'Отзыв могут оставить только клиенты, которые уже пользовались нашими услугами. По этому телефону заявок не найдено. Если ошиблись номером — проверьте и попробуйте снова или позвоните нам.'

export async function submitReview(raw: unknown): Promise<SubmitReviewResult> {
  const body = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const parsed = reviewSchema.safeParse(raw)

  if (!parsed.success) {
    return {
      ok: false,
      error: 'Проверьте поля формы',
      fieldErrors: parsed.error.flatten().fieldErrors as Record<string, string[]>,
    }
  }

  const data = parsed.data

  const blocked = await guardPublicForm({
    honeypot: data.website,
    challenge: body.challenge,
  })
  if (blocked) return blocked

  const headerStore = await headers()
  const ip =
    headerStore.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headerStore.get('x-real-ip') ||
    'unknown'

  const limited = rateLimit(`review:${ip}`, 3, 60_000)
  if (!limited.ok) {
    return {
      ok: false,
      error: `Слишком много отправок. Повторите через ${limited.retryAfterSec} сек.`,
    }
  }

  try {
    const payload = await getPayloadClient()
    const hasOrders = await hasCustomerOrders(payload, data.phone)

    if (!hasOrders) {
      return {
        ok: false,
        error: NO_ORDER_MESSAGE,
      }
    }

    const customer = await upsertCustomerFromLead(payload, {
      phone: data.phone,
      name: data.authorName,
    })

    await payload.create({
      collection: 'reviews',
      overrideAccess: true,
      data: {
        authorName: sanitizePlainText(data.authorName, 80),
        phone: sanitizePlainText(data.phone, 30),
        ...(customer ? { customer: customer.id as number } : {}),
        location: data.location ? sanitizePlainText(data.location, 120) : undefined,
        text: sanitizePlainText(data.text, 2000),
        rating: data.rating,
        sourcePage: data.sourcePage
          ? sanitizePlainText(data.sourcePage, 200)
          : undefined,
        reviewedAt: new Date().toISOString(),
        published: false,
      },
    })

    return { ok: true }
  } catch (error) {
    console.error('submitReview failed', error)
    return {
      ok: false,
      error: 'Не удалось отправить отзыв. Попробуйте позже или напишите нам.',
    }
  }
}
