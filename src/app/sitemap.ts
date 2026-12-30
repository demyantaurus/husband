import type { MetadataRoute } from 'next'

import { getPosts } from '@/entities/post/api/getPosts'
import { getServices } from '@/entities/service/api/getServices'
import { siteConfig } from '@/shared/config/site'

export const revalidate = 60

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    '',
    '/services',
    '/prices',
    '/blog',
    '/about',
    '/reviews',
    '/contacts',
    '/privacy',
    '/offer',
  ].map((path) => ({
    url: `${siteConfig.url}${path || '/'}`,
    lastModified: new Date(),
    changeFrequency: path === '' || path === '/blog' ? 'weekly' : 'monthly',
    priority: path === '' ? 1 : path === '/services' || path === '/blog' ? 0.9 : 0.7,
  }))

  try {
    const [services, posts] = await Promise.all([getServices(), getPosts(100)])
    const serviceRoutes: MetadataRoute.Sitemap = services.map((service) => ({
      url: `${siteConfig.url}/services/${service.slug}`,
      lastModified: service.updatedAt ? new Date(service.updatedAt) : new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    }))
    const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
      url: `${siteConfig.url}/blog/${post.slug}`,
      lastModified: post.updatedAt ? new Date(post.updatedAt) : new Date(),
      changeFrequency: 'monthly',
      priority: 0.75,
    }))
    return [...staticRoutes, ...serviceRoutes, ...postRoutes]
  } catch {
    return staticRoutes
  }
}
