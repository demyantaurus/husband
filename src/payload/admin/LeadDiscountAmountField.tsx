'use client'

import { NumberField, useForm, useFormFields } from '@payloadcms/ui'
import type { NumberFieldClientComponent } from 'payload'
import { useEffect } from 'react'

import {
  calcDiscountAmount,
  calcFinalAmount,
} from '@/entities/promo/lib/calcDiscount'

function sameMoney(a: unknown, b: number | null): boolean {
  if (a == null && b == null) return true
  if (a == null || b == null) return false
  return Number(a) === b
}

/**
 * Live-calc «Сумма скидки» and «К оплате» from quotedPrice × discountPercent
 * while editing a lead in admin (before save).
 */
export const LeadDiscountAmountField: NumberFieldClientComponent = (props) => {
  const { dispatchFields } = useForm()

  const quotedPrice = useFormFields(([fields]) => fields.quotedPrice?.value)
  const discountPercent = useFormFields(([fields]) => fields.discountPercent?.value)
  const discountAmount = useFormFields(([fields]) => fields.discountAmount?.value)
  const finalAmount = useFormFields(([fields]) => fields.finalAmount?.value)

  useEffect(() => {
    let nextDiscount: number | null = null
    let nextFinal: number | null = null

    if (quotedPrice != null && quotedPrice !== '') {
      const base = Number(quotedPrice)
      const pct = Number(discountPercent) || 0
      if (Number.isFinite(base) && base >= 0) {
        nextDiscount = calcDiscountAmount(base, pct)
        nextFinal = calcFinalAmount(base, pct)
      }
    }

    if (!sameMoney(discountAmount, nextDiscount)) {
      dispatchFields({
        type: 'UPDATE',
        path: 'discountAmount',
        value: nextDiscount,
      })
    }

    if (!sameMoney(finalAmount, nextFinal)) {
      dispatchFields({
        type: 'UPDATE',
        path: 'finalAmount',
        value: nextFinal,
      })
    }
  }, [quotedPrice, discountPercent, discountAmount, finalAmount, dispatchFields])

  return <NumberField {...props} />
}
