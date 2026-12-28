export const PWA_DISCOUNT_PERCENT = 5

export const PWA_INSTALLED_KEY = 'pwa-installed'
export const PWA_DISMISSED_KEY = 'pwa-prompt-dismissed'
export const PWA_PROMPT_EVENT = 'pwa:prompt'
export const PWA_INSTALLED_EVENT = 'pwa:installed'

export type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

declare global {
  interface Window {
    __pwaPrompt?: BeforeInstallPromptEvent | null
  }
}

/** Captures the install prompt before React hydrates. */
export const PWA_EARLY_SCRIPT = `(function(){
window.addEventListener('beforeinstallprompt',function(e){
e.preventDefault();
window.__pwaPrompt=e;
try{localStorage.removeItem('${PWA_INSTALLED_KEY}')}catch(_){}
window.dispatchEvent(new Event('${PWA_PROMPT_EVENT}'));
});
window.addEventListener('appinstalled',function(){
window.__pwaPrompt=null;
try{localStorage.setItem('${PWA_INSTALLED_KEY}','1')}catch(_){}
window.dispatchEvent(new Event('${PWA_INSTALLED_EVENT}'));
});
})();`

const APP_MODES = ['standalone', 'minimal-ui', 'window-controls-overlay']

export function isPwaMode(): boolean {
  if (typeof window === 'undefined') return false
  const nav = navigator as Navigator & { standalone?: boolean }
  if (nav.standalone === true) return true
  return APP_MODES.some((mode) => window.matchMedia(`(display-mode: ${mode})`).matches)
}

export function subscribePwaMode(onChange: () => void): () => void {
  const queries = APP_MODES.map((mode) => window.matchMedia(`(display-mode: ${mode})`))
  for (const query of queries) query.addEventListener('change', onChange)
  return () => {
    for (const query of queries) query.removeEventListener('change', onChange)
  }
}

/** Yandex Browser on Android only creates a shortcut that opens in a regular tab. */
export function isYandexAndroid(): boolean {
  const ua = navigator.userAgent
  return /Android/i.test(ua) && /YaBrowser|YaSearchBrowser/i.test(ua)
}

export function chromeIntentUrl(): string {
  const { host, pathname, search } = window.location
  return `intent://${host}${pathname}${search}#Intent;scheme=https;package=com.android.chrome;end`
}

export function isIos(): boolean {
  const ua = navigator.userAgent
  return /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
}
