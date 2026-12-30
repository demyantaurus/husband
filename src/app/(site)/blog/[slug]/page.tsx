import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getPostBySlug, getPosts } from '@/entities/post/api/getPosts'
import { siteConfig } from '@/shared/config/site'
import { BlogPostPage } from '@/views/blog-post'

type PageProps = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  try {
    const posts = await getPosts(100)
    return posts.map((post) => ({ slug: post.slug }))
  } catch {
    return []
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()

  const title = post.seo?.title || post.title
  const description = post.seo?.description || post.excerpt

  return {
    title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: `${title} – ${siteConfig.name}`,
      description,
      url: `/blog/${slug}`,
      type: 'article',
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.updatedAt,
    },
  }
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params
  return <BlogPostPage slug={slug} />
}
