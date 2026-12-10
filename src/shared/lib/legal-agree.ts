import { z } from 'zod'

export const LEGAL_AGREE_MESSAGE =
  'Подтвердите, что ознакомились с публичным договором и политикой конфиденциальности'

/** Client checkbox (boolean from react-hook-form). */
export const legalAgreeField = z.boolean().refine((value) => value === true, {
  message: LEGAL_AGREE_MESSAGE,
})

/** Server FormData / loose values → must be true. */
export const legalAgreeServerField = z.preprocess((value) => {
  if (value === true || value === 'true' || value === 'on' || value === '1') return true
  return false
}, z.boolean().refine((value) => value === true, { message: LEGAL_AGREE_MESSAGE }))
