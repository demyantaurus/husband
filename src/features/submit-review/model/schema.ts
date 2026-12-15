import { z } from 'zod'

import { legalAgreeField, legalAgreeServerField } from '@/shared/lib/legal-agree'
import { isValidByPhone, normalizeByPhone } from '@/shared/lib/phone-by'

const byPhone = z
  .string()
  .trim()
  .min(1, 'Укажите телефон')
  .refine(isValidByPhone, {
    message: 'Введите номер Беларуси: +375 (29) XXX-XX-XX',
  })

const reviewFields = {
  authorName: z
    .string()
    .trim()
    .min(2, 'Укажите имя (минимум 2 символа)')
    .max(80, 'Слишком длинное имя'),
  phone: byPhone,
  location: z.string().trim().max(120, 'Слишком длинный район').optional().or(z.literal('')),
  text: z
    .string()
    .trim()
    .min(20, 'Напишите чуть подробнее (от 20 символов)')
    .max(2000, 'Слишком длинный отзыв'),
  rating: z.coerce.number().int().min(1, 'Выберите оценку').max(5, 'Максимум 5★'),
  sourcePage: z.string().max(200).optional().or(z.literal('')),
  /** Honeypot — must stay empty in the browser. */
  website: z.string().max(0).optional().or(z.literal('')),
}

export const reviewFormSchema = z.object({
  ...reviewFields,
  agree: legalAgreeField,
})

/** Server schema: honeypot may be filled by bots (handled after parse). */
export const reviewSchema = z
  .object({
    ...reviewFields,
    website: z.string().optional().or(z.literal('')),
    agree: legalAgreeServerField,
  })
  .transform((data) => ({
    ...data,
    phone: normalizeByPhone(data.phone) || data.phone,
  }))

export type ReviewFormValues = z.input<typeof reviewFormSchema>
export type ReviewInput = z.output<typeof reviewSchema>
