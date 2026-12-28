export { claimNailPromo, type ClaimNailPromoResult } from './api/claimNailPromo'
export { redeemPromoCode, type RedeemPromoResult } from './api/redeemPromoCode'
export {
  STORAGE_CODE,
  STORAGE_DISCOUNT,
  STORAGE_TOKEN,
  clearStoredPromo,
  emptyStored,
  ensureClientToken,
  hasClaimedPromo,
  persistPromo,
  readStoredPromo,
  subscribeStoredPromo,
  type StoredPromo,
} from './lib/clientStorage'
