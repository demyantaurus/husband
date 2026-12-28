export const STORAGE_TOKEN = 'nail-promo-token'
export const STORAGE_CODE = 'nail-promo-code'
export const STORAGE_DISCOUNT = 'nail-promo-discount'
const STORAGE_CLAIMED = 'nail-promo-claimed'

/** True once this browser has won a promo, even after the code was used. */
export function hasClaimedPromo(): boolean {
  try {
    return Boolean(localStorage.getItem(STORAGE_CODE) || localStorage.getItem(STORAGE_CLAIMED))
  } catch {
    return false
  }
}

export type StoredPromo = {
  code: string | null
  discount: number | null
}

export const emptyStored: StoredPromo = { code: null, discount: null }

let storedCache: StoredPromo = emptyStored
const listeners = new Set<() => void>()

function emitStoredPromo(): void {
  for (const listener of listeners) listener()
}

/** useSyncExternalStore subscribe — also syncs across tabs via `storage`. */
export function subscribeStoredPromo(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange)
  if (typeof window !== 'undefined') {
    const onStorage = (event: StorageEvent) => {
      if (
        event.key === STORAGE_CODE ||
        event.key === STORAGE_DISCOUNT ||
        event.key == null
      ) {
        onStoreChange()
      }
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(onStoreChange)
      window.removeEventListener('storage', onStorage)
    }
  }
  return () => {
    listeners.delete(onStoreChange)
  }
}

/** Stable snapshot for useSyncExternalStore (same ref if values unchanged). */
export function readStoredPromo(): StoredPromo {
  try {
    const code = localStorage.getItem(STORAGE_CODE)
    const rawDiscount = localStorage.getItem(STORAGE_DISCOUNT)
    const discount = rawDiscount != null ? Number(rawDiscount) || null : null
    if (storedCache.code === code && storedCache.discount === discount) {
      return storedCache
    }
    storedCache = { code, discount }
    return storedCache
  } catch {
    return emptyStored
  }
}

export function ensureClientToken(): string {
  try {
    const existing = localStorage.getItem(STORAGE_TOKEN)
    if (existing && /^[a-zA-Z0-9_-]{16,64}$/.test(existing)) return existing
    const bytes = new Uint8Array(18)
    crypto.getRandomValues(bytes)
    const token = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
    localStorage.setItem(STORAGE_TOKEN, token)
    return token
  } catch {
    return `anon${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`
  }
}

export function persistPromo(code: string, discountPercent: number): void {
  try {
    localStorage.setItem(STORAGE_CLAIMED, '1')
    localStorage.setItem(STORAGE_CODE, code)
    localStorage.setItem(STORAGE_DISCOUNT, String(discountPercent))
    storedCache = { code, discount: discountPercent }
    emitStoredPromo()
  } catch {
    /* ignore */
  }
}

/** Clear game promo after it was used in a lead. */
export function clearStoredPromo(): void {
  try {
    if (localStorage.getItem(STORAGE_CODE)) localStorage.setItem(STORAGE_CLAIMED, '1')
    localStorage.removeItem(STORAGE_CODE)
    localStorage.removeItem(STORAGE_DISCOUNT)
  } catch {
    /* ignore */
  }
  storedCache = emptyStored
  emitStoredPromo()
}
