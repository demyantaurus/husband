import { Suspense } from 'react'
import Link from 'next/link'

import { getPosts } from '@/entities/post/api/getPosts'
import {
  defaultBlogSettings,
  getBlogSettings,
} from '@/entities/settings/api/getBlogSettings'
import { blogFallbackImageSrc } from '@/shared/lib/blog-fallback-image'
import { formatDate } from '@/shared/lib/format'
import { asMedia } from '@/shared/lib/media'
import { AdaptiveImage } from '@/shared/ui/AdaptiveImage'
import { Container } from '@/shared/ui/Container'
import { BlogCardsSkeleton, LeadSectionSkeleton } from '@/shared/ui/PageSkeleton'
import { LeadSection } from '@/widgets/lead-section'

import styles from './BlogPage.module.css'

const ABOVE_FOLD_POSTS = 6

async function BlogIntro() {
  const settings = await getBlogSettings()

  return (
    <div className={styles.intro}>
      <Container>
        <h1>{settings.title || defaultBlogSettings.title}</h1>
        <p>{settings.lead || defaultBlogSettings.lead}</p>
      </Container>
    </div>
  )
}

function BlogCards({ posts }: { posts: Awaited<ReturnType<typeof getPosts>> }) {
  return (
    <ul className={styles.list}>
      {posts.map((post) => {
        const fallback = blogFallbackImageSrc(post.slug)
        const date = formatDate(post.publishedAt)

        return (
          <li key={post.id}>
            <Link href={`/blog/${post.slug}`} className={styles.card}>
              <div className={styles.media}>
                <AdaptiveImage
                  media={asMedia(post.cover)}
                  mobileMedia={asMedia(post.coverMobile)}
                  prefer="card"
                  mobilePrefer="card"
                  alt={post.title}
                  fallbackSrc={fallback}
                  mobileFallbackSrc={fallback}
                />
              </div>
              <div className={styles.body}>
                {date ? <p className={styles.date}>{date}</p> : null}
                <h2>{post.title}</h2>
                <p className={styles.excerpt}>{post.excerpt}</p>
                <span className={styles.more}>Читать</span>
              </div>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

async function BlogPostsAbove() {
  const posts = await getPosts(ABOVE_FOLD_POSTS)

  return (
    <Container>
      {posts.length === 0 ? (
        <p className={styles.empty}>Статьи появятся после публикации.</p>
      ) : (
        <BlogCards posts={posts} />
      )}
    </Container>
  )
}

async function BlogPostsRest() {
  const posts = await getPosts(24)
  const rest = posts.slice(ABOVE_FOLD_POSTS)
  if (rest.length === 0) return null

  return (
    <Container>
      <BlogCards posts={rest} />
    </Container>
  )
}

export function BlogPage() {
  return (
    <>
      <Suspense
        fallback={
          <div className={styles.intro}>
            <Container>
              <h1>{defaultBlogSettings.title}</h1>
              <p>{defaultBlogSettings.lead}</p>
            </Container>
          </div>
        }
      >
        <BlogIntro />
      </Suspense>
      <Suspense fallback={<BlogCardsSkeleton />}>
        <BlogPostsAbove />
      </Suspense>
      <Suspense fallback={null}>
        <BlogPostsRest />
      </Suspense>
      <Suspense fallback={<LeadSectionSkeleton />}>
        <LeadSection sourcePage="/blog" title="Нужен мастер на выезд?" />
      </Suspense>
    </>
  )
}
