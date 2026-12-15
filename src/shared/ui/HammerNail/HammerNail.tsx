'use client'

import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from 'react'

import {
  claimNailPromo,
  emptyStored,
  ensureClientToken,
  persistPromo,
  readStoredPromo,
  subscribeStoredPromo,
} from '@/features/nail-promo'
import { cn } from '@/shared/lib/cn'

import styles from './HammerNail.module.css'
import { PromoToast } from './PromoToast'
import {
  BOARD_TOP,
  IMPACT_DELAY_MS,
  RETURN_DELAY_MS,
  clampHitsNeeded,
  nailSinkPx,
  peakAngleForHit,
} from './helpers/swing'

type HammerNailProps = {
  className?: string
  enabled?: boolean
  hitsRequired?: number
  discountPercent?: number
}

const subscribeClient = () => () => {}

/** Interactive claw hammer: click to drive the nail into a board, then get a promo. */
export function HammerNail({
  className,
  enabled = true,
  hitsRequired = 5,
  discountPercent = 10,
}: HammerNailProps) {
  const labelId = useId()
  const clipId = useId().replace(/:/g, '')
  const hitsNeeded = clampHitsNeeded(hitsRequired)
  const isClient = useSyncExternalStore(subscribeClient, () => true, () => false)
  const stored = useSyncExternalStore(
    subscribeStoredPromo,
    readStoredPromo,
    () => emptyStored,
  )
  /* Avoid localStorage-driven markup until after hydration */
  const storedPromo = isClient ? stored : emptyStored

  const [hits, setHits] = useState(0)
  const [swinging, setSwinging] = useState(false)
  const [sessionPromo, setSessionPromo] = useState<string | null>(null)
  const [sessionDiscount, setSessionDiscount] = useState<number | null>(null)
  const [toastOpen, setToastOpen] = useState(false)
  const [claimError, setClaimError] = useState<string | null>(null)
  const [claiming, setClaiming] = useState(false)
  const [copied, setCopied] = useState(false)
  const [hammerAngle, setHammerAngle] = useState(0)
  const busyRef = useRef(false)
  const timersRef = useRef<number[]>([])

  const promoCode = sessionPromo ?? storedPromo.code
  const promoDiscount = sessionDiscount ?? storedPromo.discount ?? discountPercent
  const alreadyWon = Boolean(storedPromo.code) && sessionPromo == null
  const effectiveHits = alreadyWon ? hitsNeeded : hits

  const nailDriven = effectiveHits >= hitsNeeded || Boolean(promoCode)
  const nailSink = nailSinkPx(effectiveHits, hitsNeeded)
  /* After the final hit (or if already won) keep the hammer resting on the nail */
  const displayAngle =
    nailDriven && !swinging ? peakAngleForHit(hitsNeeded, hitsNeeded) : hammerAngle

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) window.clearTimeout(id)
    }
  }, [])

  function schedule(fn: () => void, ms: number) {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((timer) => timer !== id)
      fn()
    }, ms)
    timersRef.current.push(id)
  }

  const finishAndClaim = useCallback(async () => {
    if (busyRef.current) return
    busyRef.current = true
    setClaiming(true)
    setClaimError(null)

    try {
      const token = ensureClientToken()
      const result = await claimNailPromo(token)
      if (!result.ok) {
        setClaimError(result.error)
        return
      }
      setSessionPromo(result.code)
      setSessionDiscount(result.discountPercent)
      setToastOpen(true)
      persistPromo(result.code, result.discountPercent)
    } finally {
      setClaiming(false)
      busyRef.current = false
    }
  }, [setClaiming, setClaimError])

  const onHit = useCallback(() => {
    if (!enabled || swinging || claiming || busyRef.current || promoCode) return

    /* Final hit already landed but claim failed — retry without another swing */
    if (hits >= hitsNeeded) {
      void finishAndClaim()
      return
    }

    const next = Math.min(hitsNeeded, hits + 1)
    const peak = peakAngleForHit(next, hitsNeeded)

    setSwinging(true)
    setHammerAngle(peak)

    schedule(() => {
      setHits(next)
    }, IMPACT_DELAY_MS)

    schedule(() => {
      const finished = next >= hitsNeeded
      if (!finished) {
        setHammerAngle(0)
      }
      setSwinging(false)
      if (finished) {
        void finishAndClaim()
      }
    }, RETURN_DELAY_MS)
  }, [enabled, swinging, claiming, promoCode, hits, hitsNeeded, finishAndClaim])

  async function copyCode() {
    if (!promoCode) return
    try {
      await navigator.clipboard.writeText(promoCode)
      setCopied(true)
      schedule(() => setCopied(false), 1600)
    } catch {
      /* ignore */
    }
  }

  const interactive = enabled && !promoCode
  const remaining = Math.max(0, hitsNeeded - effectiveHits)

  return (
    <div className={cn(styles.wrap, className)}>
      <button
        type="button"
        className={cn(
          styles.root,
          interactive && styles.clickable,
          nailDriven && styles.done,
        )}
        onClick={onHit}
        disabled={!interactive || swinging || claiming}
        aria-labelledby={labelId}
        aria-describedby={
          toastOpen && promoCode ? `${labelId}-promo` : undefined
        }
      >
        <span id={labelId} className={styles.srOnly}>
          {promoCode
            ? `Гвоздь забит в доску. Промокод ${promoCode}`
            : `Выбей скидку: забейте гвоздь в доску. Осталось ударов: ${remaining}`}
        </span>

        <svg
          className={styles.svg}
          viewBox="0 0 140 96"
          width="140"
          height="96"
          aria-hidden="true"
        >
          <defs>
            <clipPath id={`nail-above-${clipId}`}>
              <rect x="0" y="0" width="140" height={BOARD_TOP} />
            </clipPath>
            <linearGradient
              id={`board-fill-${clipId}`}
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#E8C48A" />
              <stop offset="40%" stopColor="#D2A05C" />
              <stop offset="100%" stopColor="#B07D3A" />
            </linearGradient>
          </defs>

          {/* Nail: sinks until only hat remains above the board */}
          <g clipPath={`url(#nail-above-${clipId})`}>
            <g
              className={styles.nail}
              style={{ transform: `translateY(${nailSink}px)` }}
            >
              <path d="M84.5 28 L88 28 L89.5 52 L83 52 Z" fill="#D1D5DB" />
              <ellipse cx="86.25" cy="27.2" rx="7.5" ry="3.1" fill="#F9FAFB" />
              <ellipse
                cx="86.25"
                cy="26.4"
                rx="4.2"
                ry="1.5"
                fill="#E5E7EB"
                opacity="0.75"
              />
            </g>
          </g>

          {/* Wide oak board */}
          <g className={styles.board}>
            <rect
              x="28"
              y={BOARD_TOP}
              width="102"
              height="36"
              rx="4"
              fill={`url(#board-fill-${clipId})`}
            />
            <rect
              x="28"
              y={BOARD_TOP}
              width="102"
              height="8"
              rx="3"
              fill="#F0D5A4"
            />
            <path
              d="M36 64 H122 M38 73 H120 M37 82 H118"
              stroke="#8A5A28"
              strokeWidth="1.7"
              strokeLinecap="round"
              opacity="0.5"
            />
            <rect
              x="28"
              y={BOARD_TOP}
              width="102"
              height="36"
              rx="4"
              fill="none"
              stroke="#8B5E2E"
              strokeWidth="1.5"
            />
            <rect
              x="31"
              y={BOARD_TOP + 1.5}
              width="96"
              height="2.8"
              rx="1"
              fill="#FFF3D6"
              opacity="0.65"
            />
          </g>

          {/*
            Hammer as one rigid group: upright local draw (head ⊥ handle),
            then rotated so the face hits the nail. CSS swings the whole group.
          */}
          <g
            className={cn(styles.hammer, swinging && styles.hammerSwing)}
            style={{ "--hammer-angle": `${displayAngle}deg` } as CSSProperties}
          >
            <g transform="rotate(-48 48 76)">
              {/* Handle along local Y */}
              <rect
                x="42"
                y="30"
                width="12"
                height="50"
                rx="3.5"
                fill="#92400E"
              />
              <rect
                x="45"
                y="34"
                width="4"
                height="40"
                rx="1.5"
                fill="#FBBF24"
                opacity="0.35"
              />
              {/* Head: long axis along local X = perpendicular to handle */}
              <rect
                x="28"
                y="16"
                width="40"
                height="16"
                rx="2.5"
                fill="#FEE600"
              />
              {/* Striking face (right end) */}
              <rect
                x="63"
                y="18"
                width="4.5"
                height="12"
                rx="1"
                fill="#17222A"
                opacity="0.2"
              />
            </g>
          </g>
        </svg>
      </button>

      {interactive && hits === 0 && !swinging && !claiming ? (
        <span className={styles.hint} aria-hidden="true">
          <span className={styles.hintBubble}>
            <span className={styles.hintSpark} aria-hidden="true" />
            <span className={styles.hintLabel}>Выбей скидку</span>
          </span>
          <span className={styles.hintTail} />
        </span>
      ) : null}

      {claimError ? <p className={styles.error}>{claimError}</p> : null}
      {claiming && !promoCode ? (
        <p className={styles.srOnly} role="status">
          Готовим промокод…
        </p>
      ) : null}

      {isClient && promoCode ? (
        <PromoToast
          open={toastOpen}
          code={promoCode}
          discountPercent={promoDiscount}
          copied={copied}
          labelId={labelId}
          onClose={() => setToastOpen(false)}
          onCopy={copyCode}
        />
      ) : null}
    </div>
  )
}
