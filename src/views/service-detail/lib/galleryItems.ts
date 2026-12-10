import { asMedia, type MediaLike } from '@/shared/lib/media'

export type ServiceGalleryItem = {
  key: string
  desktop: MediaLike
  mobile: MediaLike
}

type GalleryRow = {
  id?: string | null
  image?: unknown
  imageMobile?: unknown
} | null

/** Flatten CMS gallery rows into renderable media pairs. */
export function galleryItems(
  gallery: GalleryRow[] | null | undefined,
): ServiceGalleryItem[] {
  if (!gallery?.length) return []

  const items: ServiceGalleryItem[] = []
  for (let index = 0; index < gallery.length; index += 1) {
    const row = gallery[index]
    if (!row || typeof row !== 'object') continue
    const desktop = asMedia(row.image)
    const mobile = asMedia(row.imageMobile)
    if (!desktop && !mobile) continue
    items.push({
      key: String(row.id ?? index),
      desktop,
      mobile,
    })
  }
  return items
}
