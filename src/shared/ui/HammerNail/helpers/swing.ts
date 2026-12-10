/** Board top Y in SVG units – nail is clipped below this line */
export const BOARD_TOP = 52;
/** Sink until only the nail hat sits on the board surface */
export const NAIL_SINK_MAX = 24;

/** Nail sinks only at impact, not during the wind-up */
export const IMPACT_DELAY_MS = 170;
export const RETURN_DELAY_MS = 340;

const HITS_MIN = 3;
const HITS_MAX = 12;
/** First hit peak angle */
const PEAK_BASE_DEG = 97;
/**
 * Reference design: +5° each hit over 5 hits → +20° from first to last.
 * For other hit counts the step scales so the final lean stays the same.
 */
const PEAK_STEP_REF_DEG = 5;
const PEAK_HITS_REF = 5;
const PEAK_TOTAL_EXTRA_DEG = PEAK_STEP_REF_DEG * (PEAK_HITS_REF - 1);

export function clampHitsNeeded(hitsRequired: number): number {
  return Math.min(HITS_MAX, Math.max(HITS_MIN, hitsRequired));
}

/** Degrees added per hit so the last strike matches the 5-hit reference lean. */
export function peakStepForHits(hitsNeeded: number): number {
  const n = Math.max(1, hitsNeeded - 1);
  return PEAK_TOTAL_EXTRA_DEG / n;
}

/** Peak swing angle for the N-th hit (1-based), scaled to hitsNeeded. */
export function peakAngleForHit(hitIndex: number, hitsNeeded: number): number {
  return PEAK_BASE_DEG + (hitIndex - 1) * peakStepForHits(hitsNeeded);
}

export function nailSinkPx(hits: number, hitsNeeded: number): number {
  const progress = Math.min(1, hits / hitsNeeded);
  return progress * NAIL_SINK_MAX;
}
