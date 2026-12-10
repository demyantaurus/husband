import convertHeic from 'heic-convert'

export const LEAD_PHOTO_MAX_BYTES = 8 * 1024 * 1024 // 8 MB (HEIC с iPhone часто тяжелее)
export const LEAD_PHOTO_MAX_COUNT = 3

/** MIME after validation / conversion (what we store in Media) */
export const LEAD_PHOTO_STORED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
] as const)

const LEAD_PHOTO_INPUT_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence',
])

const LEAD_PHOTO_INPUT_EXT = new Set([
  'jpg',
  'jpeg',
  'png',
  'webp',
  'heic',
  'heif',
])

export type AllowedLeadPhotoMime = 'image/jpeg' | 'image/png' | 'image/webp'

export type ValidatedImage = {
  buffer: Buffer
  mime: AllowedLeadPhotoMime
  extension: 'jpg' | 'png' | 'webp'
  size: number
  safeName: string
}

export type ImageValidationError = {
  ok: false
  error: string
}

export type ImageValidationSuccess = {
  ok: true
  image: ValidatedImage
}

const MIME_BY_EXT: Record<string, AllowedLeadPhotoMime | 'image/heic'> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heic',
}

function detectMimeByMagic(bytes: Uint8Array): AllowedLeadPhotoMime | 'image/heic' | null {
  if (bytes.length < 12) return null

  // JPEG
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg'
  }

  // PNG
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return 'image/png'
  }

  // WEBP: RIFF....WEBP
  const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3])
  const webp = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11])
  if (riff === 'RIFF' && webp === 'WEBP') {
    return 'image/webp'
  }

  // HEIC / HEIF (ISO BMFF): ....ftyp + brand
  if (bytes.length >= 12) {
    const ftyp = String.fromCharCode(bytes[4], bytes[5], bytes[6], bytes[7])
    if (ftyp === 'ftyp') {
      const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]).toLowerCase()
      if (
        brand === 'heic' ||
        brand === 'heif' ||
        brand === 'mif1' ||
        brand === 'msf1' ||
        brand === 'hevx' ||
        brand === 'heim'
      ) {
        return 'image/heic'
      }
      // Some iPhone files use other brands; scan compatible brands nearby
      const head = Buffer.from(bytes.slice(8, Math.min(bytes.length, 64))).toString('ascii')
      if (/heic|heif|mif1|msf1/i.test(head)) return 'image/heic'
    }
  }

  return null
}

/** Reject SVG / HTML polyglots that browsers may treat as markup. */
function containsUnsafeMarkup(bytes: Uint8Array): boolean {
  const head = Buffer.from(bytes.slice(0, Math.min(bytes.length, 512)))
    .toString('utf8')
    .toLowerCase()
  return (
    head.includes('<svg') ||
    head.includes('<!doctype') ||
    head.includes('<html') ||
    head.includes('<script') ||
    head.includes('<?xml')
  )
}

function extensionForMime(mime: AllowedLeadPhotoMime): ValidatedImage['extension'] {
  if (mime === 'image/png') return 'png'
  if (mime === 'image/webp') return 'webp'
  return 'jpg'
}

function sanitizeFileBase(name: string): string {
  const base = name
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  return base || 'photo'
}

function normalizeDeclaredMime(type: string): string {
  const t = type.toLowerCase().trim()
  if (t === 'image/jpg') return 'image/jpeg'
  return t
}

async function heicToJpeg(buffer: Buffer): Promise<Buffer> {
  const output = await convertHeic({
    buffer,
    format: 'JPEG',
    quality: 0.86,
  })
  return Buffer.from(new Uint8Array(output))
}

export function validateImageUpload(
  file: File | { name: string; type: string; size: number; arrayBuffer: () => Promise<ArrayBuffer> },
): Promise<ImageValidationSuccess | ImageValidationError> {
  return validateImageUploadFromMeta(file)
}

async function validateImageUploadFromMeta(
  file: File | { name: string; type: string; size: number; arrayBuffer: () => Promise<ArrayBuffer> },
): Promise<ImageValidationSuccess | ImageValidationError> {
  if (!file || typeof file.size !== 'number') {
    return { ok: false, error: 'Файл не передан' }
  }

  if (file.size <= 0) {
    return { ok: false, error: 'Пустой файл' }
  }

  if (file.size > LEAD_PHOTO_MAX_BYTES) {
    return { ok: false, error: 'Фото больше 8 МБ' }
  }

  const declared = normalizeDeclaredMime(file.type || '')
  const lowerName = (file.name || '').toLowerCase()
  const extFromName = lowerName.split('.').pop() || ''

  // Safari / iOS often sends empty MIME for HEIC
  if (declared && !LEAD_PHOTO_INPUT_MIME.has(declared)) {
    return { ok: false, error: 'Допустимы JPEG, PNG, WebP и HEIC (фото iPhone)' }
  }

  if (extFromName && !LEAD_PHOTO_INPUT_EXT.has(extFromName) && declared) {
    // extension unknown but mime ok – still check magic below
  }
  if (extFromName && !declared && !LEAD_PHOTO_INPUT_EXT.has(extFromName)) {
    return { ok: false, error: 'Допустимы JPEG, PNG, WebP и HEIC (фото iPhone)' }
  }

  if (lowerName.endsWith('.svg') || lowerName.endsWith('.svgz') || lowerName.endsWith('.html')) {
    return { ok: false, error: 'Этот формат не поддерживается' }
  }

  const buffer = Buffer.from(await file.arrayBuffer())
  if (containsUnsafeMarkup(buffer)) {
    return { ok: false, error: 'Файл отклонён по соображениям безопасности' }
  }

  const magicMime = detectMimeByMagic(buffer)
  if (!magicMime) {
    return { ok: false, error: 'Файл не является допустимым изображением' }
  }

  if (declared) {
    const declaredNormalized =
      declared.startsWith('image/heic') || declared.startsWith('image/heif')
        ? 'image/heic'
        : declared
    if (declaredNormalized !== magicMime) {
      return { ok: false, error: 'Тип файла не совпадает с содержимым' }
    }
  }

  const expectedFromExt = MIME_BY_EXT[extFromName]
  if (expectedFromExt && expectedFromExt !== magicMime) {
    return { ok: false, error: 'Расширение файла не совпадает с содержимым' }
  }

  let storedBuffer: Buffer = Buffer.from(buffer)
  let storedMime: AllowedLeadPhotoMime =
    magicMime === 'image/heic' ? 'image/jpeg' : magicMime

  if (magicMime === 'image/heic') {
    try {
      storedBuffer = Buffer.from(await heicToJpeg(buffer))
      storedMime = 'image/jpeg'
    } catch (error) {
      console.error('HEIC convert failed', error)
      return {
        ok: false,
        error: 'Не удалось обработать фото iPhone (HEIC). Сохраните как JPEG или PNG.',
      }
    }
  }

  if (!LEAD_PHOTO_STORED_MIME.has(storedMime)) {
    return { ok: false, error: 'Допустимы JPEG, PNG, WebP и HEIC (фото iPhone)' }
  }

  const extension = extensionForMime(storedMime)

  return {
    ok: true,
    image: {
      buffer: storedBuffer,
      mime: storedMime,
      extension,
      size: storedBuffer.length,
      safeName: `${sanitizeFileBase(file.name)}.${extension}`,
    },
  }
}

/** Client-side quick checks before upload (server still re-validates). */
export function validateImageFileClient(file: File): string | null {
  if (file.size > LEAD_PHOTO_MAX_BYTES) return 'Фото больше 8 МБ'

  const type = normalizeDeclaredMime(file.type || '')
  const name = file.name.toLowerCase()
  const ext = name.split('.').pop() || ''

  if (name.endsWith('.svg') || name.endsWith('.html')) {
    return 'Этот формат не поддерживается'
  }

  // iOS часто отдаёт пустой type для HEIC
  if (!type) {
    if (ext && !LEAD_PHOTO_INPUT_EXT.has(ext)) {
      return 'Допустимы JPEG, PNG, WebP и HEIC (фото iPhone)'
    }
    return null
  }

  if (!LEAD_PHOTO_INPUT_MIME.has(type)) {
    return 'Допустимы JPEG, PNG, WebP и HEIC (фото iPhone)'
  }

  return null
}
