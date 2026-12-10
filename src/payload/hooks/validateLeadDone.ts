import { APIError, type CollectionBeforeChangeHook } from 'payload'

/** Заявку нельзя завершить без указанной оплаченной суммы. */
export const validateLeadDone: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (!data) return data

  const nextStatus = data.status ?? originalDoc?.status
  if (nextStatus !== 'done') return data

  const amount =
    data.actualAmount !== undefined ? data.actualAmount : originalDoc?.actualAmount

  if (amount == null || amount === '' || !Number.isFinite(Number(amount))) {
    throw new APIError(
      'Нельзя завершить заявку: укажите «Факт оплачено, руб.»',
      400,
      undefined,
      true,
    )
  }

  return data
}
