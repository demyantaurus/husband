import { z } from 'zod'

import { legalAgreeField, legalAgreeServerField } from '@/shared/lib/legal-agree'
import { isValidByPhone, normalizeByPhone } from '@/shared/lib/phone-by'

const byPhone = z
  .string()
  .trim()
  .min(1, 'Укажите телефон')
  .refine(isValidByPhone, {
    message: 'Введите номер в формате: +375 (ХХ) XXX-XX-XX',
  })

const leadFields = {
  name: z
    .string()
    .trim()
    .min(2, 'Укажите имя (минимум 2 символа)')
    .max(80, 'Слишком длинное имя'),
  phone: byPhone,
  message: z
    .string()
    .trim()
    .min(5, 'Опишите задачу (минимум 5 символов)')
    .max(1000, 'Слишком длинный комментарий'),
  address: z
    .string()
    .trim()
    .min(3, 'Укажите адрес или район')
    .max(200, 'Слишком длинный адрес'),
  serviceId: z.string().optional().or(z.literal('')),
  sourcePage: z.string().max(200).optional().or(z.literal('')),
  promoCode: z
    .string()
    .trim()
    .max(16, 'Слишком длинный промокод')
    .optional()
    .or(z.literal('')),
  website: z.string().max(0).optional().or(z.literal('')),
}

export const leadFormSchema = z.object({
  ...leadFields,
  agree: legalAgreeField,
})

/** Server schema: same rules, phone normalized to +375… */
export const leadSchema = z
  .object({
    ...leadFields,
    agree: legalAgreeServerField,
  })
  .transform((data) => ({
    ...data,
    phone: normalizeByPhone(data.phone) || data.phone,
  }))

export type LeadFormValues = z.infer<typeof leadFormSchema>
export type LeadInput = z.infer<typeof leadSchema>
