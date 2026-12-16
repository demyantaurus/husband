import { Onest, Unbounded } from 'next/font/google'

export const unbounded = Unbounded({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-unbounded',
  display: 'swap',
  weight: ['700', '800'],
  adjustFontFallback: true,
  fallback: ['system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
  preload: true,
})

export const onest = Onest({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-onest',
  display: 'swap',
  weight: ['400', '600', '700'],
  adjustFontFallback: true,
  fallback: ['system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
  preload: true,
})

export const fontClassNames = `${unbounded.variable} ${onest.variable}`