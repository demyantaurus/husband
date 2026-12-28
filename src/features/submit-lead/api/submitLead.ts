'use server'

import { headers } from 'next/headers'

import { normalizePromoCode } from '@/entities/promo/lib/generatePromoCode'
import { getPayloadClient } from '@/shared/api/payload'
import { guardPublicForm } from '@/shared/lib/anti-bot'
import { rateLimit } from '@/shared/lib/rate-limit'
import { sanitizePlainText } from '@/shared/lib/sanitize-text'
import {
  LEAD_PHOTO_MAX_COUNT,
  validateImageUpload,
} from '@/shared/lib/validate-image-upload'

import { leadSchema } from '../model/schema'

export type SubmitLeadResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string[]> }

export async function submitLead(formData: FormData): Promise<SubmitLeadResult> {
  const parsed = leadSchema.safeParse({
    name: formData.get('name'),
    phone: formData.get('phone'),
    contactMethod: formData.get('contactMethod') || 'phone',
    email: formData.get('email') || '',
    message: formData.get('message'),
    address: formData.get('address'),
    serviceId: formData.get('serviceId') || '',
    sourcePage: formData.get('sourcePage') || '',
    promoCode: formData.get('promoCode') || '',
    website: formData.get('website'),
    agree: formData.get('agree'),
  })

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
    challenge: formData.get('challenge'),
  })
  if (blocked) return blocked

  const headerStore = await headers()
  const ip =
    headerStore.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    headerStore.get('x-real-ip') ||
    'unknown'

  const limited = rateLimit(`lead:${ip}`, 5, 60_000)
  if (!limited.ok) {
    return {
      ok: false,
      error: `Слишком много заявок. Повторите через ${limited.retryAfterSec} сек.`,
    }
  }

  const photoEntries = formData
    .getAll('photos')
    .filter((item): item is File => item instanceof File && item.size > 0)

  if (photoEntries.length > LEAD_PHOTO_MAX_COUNT) {
    return { ok: false, error: `Можно прикрепить не больше ${LEAD_PHOTO_MAX_COUNT} фото` }
  }

  const validatedPhotos = []
  for (const file of photoEntries) {
    const result = await validateImageUpload(file)
    if (!result.ok) {
      return { ok: false, error: result.error }
    }
    validatedPhotos.push(result.image)
  }

  try {
    const payload = await getPayloadClient()
    const serviceId = data.serviceId ? Number(data.serviceId) : NaN

    const photoIds: number[] = []
    for (const image of validatedPhotos) {
      const media = await payload.create({
        collection: 'media',
        overrideAccess: true,
        data: {
          alt: sanitizePlainText(`Фото к заявке от ${data.name}`, 120),
        },
        file: {
          data: image.buffer,
          mimetype: image.mime,
          name: image.safeName,
          size: image.size,
        },
      })
      photoIds.push(media.id)
    }

    const normalizedPromo = data.promoCode
      ? normalizePromoCode(data.promoCode)
      : ''

    if (normalizedPromo) {
      const preview = await payload.find({
        collection: 'promo-codes',
        where: {
          and: [
            { code: { equals: normalizedPromo } },
            { status: { equals: 'unused' } },
            { lead: { equals: null } },
          ],
        },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      if (!preview.docs[0]) {
        return {
          ok: false,
          error: 'Промокод недействителен, уже привязан к заявке или использован',
          fieldErrors: {
            promoCode: ['Промокод недействителен, уже привязан к заявке или использован'],
          },
        }
      }
    }

    // Promo attach + discount / final price — в hooks заявки (applyLeadPromoPricing)
    await payload.create({
      collection: 'leads',
      overrideAccess: true,
      data: {
        name: sanitizePlainText(data.name, 80),
        phone: sanitizePlainText(data.phone, 30),
        contactMethod: data.contactMethod,
        ...(data.email ? { email: data.email.toLowerCase() } : {}),
        message: data.message ? sanitizePlainText(data.message, 1000) : undefined,
        address: data.address ? sanitizePlainText(data.address, 200) : undefined,
        orderSource: formData.get('pwa') === '1' ? 'pwa' : 'website',
        sourcePage: data.sourcePage
          ? sanitizePlainText(data.sourcePage, 200)
          : undefined,
        status: 'new',
        ...(normalizedPromo ? { promoCode: sanitizePlainText(normalizedPromo, 16) } : {}),
        ...(photoIds.length ? { photos: photoIds } : {}),
        ...(Number.isFinite(serviceId) ? { service: serviceId } : {}),
      },
    })

    return { ok: true }
  } catch (error) {
    console.error('submitLead failed', error)
    return { ok: false, error: 'Не удалось отправить заявку. Позвоните нам или попробуйте позже.' }
  }
}
