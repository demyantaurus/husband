import type { MediaLike } from '@/shared/lib/media'
import type { ServiceCard } from '@/widgets/services-grid'

type ServiceDoc = {
  id: string | number
  title: string
  slug: string
  shortDescription: string
  priceFrom: number
  image?: MediaLike | string | number | null
  imageMobile?: MediaLike | string | number | null
  category?:
    | {
        title?: string | null
      }
    | string
    | number
    | null
}

export function mapServiceCard(doc: ServiceDoc): ServiceCard {
  return {
    id: doc.id,
    title: doc.title,
    slug: doc.slug,
    shortDescription: doc.shortDescription,
    priceFrom: doc.priceFrom,
    image: typeof doc.image === 'object' ? doc.image : null,
    imageMobile: typeof doc.imageMobile === 'object' ? doc.imageMobile : null,
    categoryTitle:
      typeof doc.category === 'object' && doc.category ? doc.category.title : null,
  }
}
