import { unstable_cache } from 'next/cache'

export const CMS_REVALIDATE_SECONDS = 60

export const CMS_TAGS = {
  settings: 'cms-settings',
  seo: 'cms-seo',
  home: 'cms-home',
  services: 'cms-services',
  reviews: 'cms-reviews',
  faq: 'cms-faq',
  posts: 'cms-posts',
  announcements: 'cms-announcements',
  blog: 'cms-blog',
} as const

export function cmsCache<T>(
  fn: () => Promise<T>,
  keyParts: string[],
  tags: string[],
): Promise<T> {
  return unstable_cache(fn, keyParts, {
    tags,
    revalidate: CMS_REVALIDATE_SECONDS,
  })()
}
