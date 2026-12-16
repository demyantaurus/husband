const KNOWN_SERVICE_IMAGES = new Set([
  'zamena-smesitelya',
  'ustranenie-protechki',
  'ustanovka-rozetki',
  'podves-lyustry',
  'sborka-mebeli',
  'naveska-polok',
  'melkiy-bytovoy-remont',
  'zamena-zamkov-remont-dverey',
  'remont-mebeli',
])

export function serviceFallbackImageSrc(slug: string): string | null {
  if (!KNOWN_SERVICE_IMAGES.has(slug)) return null
  return `/images/services/${slug}.jpg`
}
