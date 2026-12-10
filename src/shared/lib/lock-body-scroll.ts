const LOCK_ATTR = 'data-scroll-locked'
const GAP_VAR = '--scroll-lock-gap'

let lockCount = 0

function scrollbarGap() {
  return Math.max(0, window.innerWidth - document.documentElement.clientWidth)
}

function isScrollable(el: Element) {
  const style = window.getComputedStyle(el)
  const overflowY = style.overflowY
  const canScroll = overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay'
  return canScroll && el.scrollHeight > el.clientHeight
}

function allowTouchScroll(target: EventTarget | null) {
  if (!(target instanceof Element)) return false

  let node: Element | null = target
  while (node && node !== document.body && node !== document.documentElement) {
    if (node.getAttribute('role') === 'dialog' || node.hasAttribute('data-scroll-lock-scrollable')) {
      return true
    }
    if (isScrollable(node)) return true
    node = node.parentElement
  }
  return false
}

/** Locks page scroll without layout jump when the scrollbar disappears. */
export function lockBodyScroll() {
  const html = document.documentElement
  const body = document.body

  if (lockCount === 0) {
    const gap = scrollbarGap()
    html.style.setProperty(GAP_VAR, `${gap}px`)
    html.setAttribute(LOCK_ATTR, 'true')
    body.style.paddingRight = gap ? `${gap}px` : ''

    const onTouchMove = (event: TouchEvent) => {
      if (allowTouchScroll(event.target)) return
      event.preventDefault()
    }

    document.addEventListener('touchmove', onTouchMove, { passive: false })
    ;(body as HTMLElement & { __scrollLockTouch?: (e: TouchEvent) => void }).__scrollLockTouch =
      onTouchMove
  }

  lockCount += 1

  return () => {
    lockCount = Math.max(0, lockCount - 1)
    if (lockCount > 0) return

    const htmlEl = document.documentElement
    const bodyEl = document.body as HTMLElement & {
      __scrollLockTouch?: (e: TouchEvent) => void
    }

    if (bodyEl.__scrollLockTouch) {
      document.removeEventListener('touchmove', bodyEl.__scrollLockTouch)
      delete bodyEl.__scrollLockTouch
    }

    htmlEl.removeAttribute(LOCK_ATTR)
    htmlEl.style.removeProperty(GAP_VAR)
    bodyEl.style.paddingRight = ''
  }
}
