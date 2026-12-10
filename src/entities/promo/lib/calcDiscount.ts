/** Round money to kopecks-friendly whole rubles (ceil down to 2 decimals then nearest). */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function calcDiscountAmount(basePrice: number, discountPercent: number): number {
  if (!Number.isFinite(basePrice) || basePrice <= 0) return 0
  if (!Number.isFinite(discountPercent) || discountPercent <= 0) return 0
  const pct = Math.min(100, Math.max(0, discountPercent))
  return roundMoney((basePrice * pct) / 100)
}

export function calcFinalAmount(basePrice: number, discountPercent: number): number {
  if (!Number.isFinite(basePrice) || basePrice < 0) return 0
  const discount = calcDiscountAmount(basePrice, discountPercent)
  return roundMoney(Math.max(0, basePrice - discount))
}
