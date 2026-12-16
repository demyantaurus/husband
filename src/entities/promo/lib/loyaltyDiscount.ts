export type LoyaltyTier = {
  minClosedOrders: number
  discountPercent: number
}

/** Highest matching tier by closed-order count (ties → higher %). */
export function resolveLoyaltyDiscountPercent(
  closedOrderCount: number,
  tiers: LoyaltyTier[] | null | undefined,
): number {
  if (!Number.isFinite(closedOrderCount) || closedOrderCount < 0) return 0
  if (!tiers?.length) return 0

  let best = 0
  for (const tier of tiers) {
    const min = Number(tier.minClosedOrders)
    const pct = Number(tier.discountPercent)
    if (!Number.isFinite(min) || !Number.isFinite(pct)) continue
    if (closedOrderCount >= min) {
      best = Math.max(best, Math.min(100, Math.max(0, pct)))
    }
  }
  return best
}
