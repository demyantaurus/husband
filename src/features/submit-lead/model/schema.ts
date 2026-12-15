import { z } from 'zod'

import { legalAgreeField, legalAgreeServerField } from '@/shared/lib/legal-agree'
import { isValidByPhone, normalizeByPhone } from '@/shared/lib/phone-by'

const required = (min: number, max: number, empty: string, tooLong: string) =>
  z.string().trim().min(min, empty).max(max, tooLong)

const optional = (max?: number) => {
  const base = z.string().trim()
  return (max == null ? base : base.max(max)).optional().or(z.literal(''))
}

const leadBase = z.object({
  name: required(2, 80, 'Укажите имя (минимум 2 символа)', 'Слишком длинное имя'),
  phone: z
    .string()
    .trim()
    .min(1, 'Укажите телефон')
    .refine(isValidByPhone, {
      message: 'Введите номер в формате: +375 (ХХ) XXX-XX-XX',
    }),
  message: required(5, 1000, 'Опишите задачу (минимум 5 символов)', 'Слишком длинный комментарий'),
  address: required(3, 200, 'Укажите адрес или район', 'Слишком длинный адрес'),
  serviceId: optional(),
  sourcePage: optional(200),
  promoCode: optional(16),
  /** Honeypot: empty for humans; bots may fill — handled in guardPublicForm. */
  website: z.string().optional(),
})

export const leadFormSchema = leadBase.extend({
  agree: legalAgreeField,
})

export const leadSchema = leadBase
  .extend({ agree: legalAgreeServerField })
  .transform((data) => ({
    ...data,
    phone: normalizeByPhone(data.phone) || data.phone,
  }))

export type LeadFormValues = z.infer<typeof leadFormSchema>
export type LeadInput = z.infer<typeof leadSchema>
