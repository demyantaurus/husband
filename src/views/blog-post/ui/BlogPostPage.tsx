import { Suspense } from 'react'
import { notFound } from 'next/navigation'

import { getPostBySlug } from '@/entities/post/api/getPosts'
import { OpenLeadButton } from '@/features/submit-lead'
import { getMinOrder } from '@/shared/api/minOrder'
import { formatMinOrder } from '@/shared/config/pricing'
import { siteConfig } from '@/shared/config/site'
import { blogFallbackImageSrc } from '@/shared/lib/blog-fallback-image'
import { formatDate } from '@/shared/lib/format'
import { asMedia } from '@/shared/lib/media'
import { buildBreadcrumbSchema } from '@/shared/lib/seo-schema'
import { renderSimpleMarkdown } from '@/shared/lib/simple-markdown'
import { AdaptiveImage } from '@/shared/ui/AdaptiveImage'
import { BackLink } from '@/shared/ui/BackLink'
import { Container } from '@/shared/ui/Container'
import { JsonLd } from '@/shared/ui/JsonLd'
import { LeadSectionSkeleton } from '@/shared/ui/PageSkeleton'
import { ShareButtons } from '@/shared/ui/ShareButtons'
import { LeadSection } from '@/widgets/lead-section'

import styles from './BlogPostPage.module.css'

type BlogPostPageProps = {
  slug: string
}

export async function BlogPostPage({ slug }: BlogPostPageProps) {
  const [post, minOrder] = await Promise.all([getPostBySlug(slug), getMinOrder()])
  if (!post) notFound()

  const cover = asMedia(post.cover)
  const coverMobile = asMedia(post.coverMobile)
  const fallback = blogFallbackImageSrc(post.slug)
  const date = formatDate(post.publishedAt)
  const hasCover = Boolean(cover || fallback)
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedAt || post.createdAt,
    dateModified: post.updatedAt,
    author: {
      '@type': 'Organization',
      name: siteConfig.name,
    },
    publisher: {
      '@type': 'Organization',
      name: siteConfig.name,
      url: siteConfig.url,
    },
    mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`,
  }

  return (
    <>
      <JsonLd data={articleSchema} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: 'Главная', path: '/' },
          { name: 'Блог', path: '/blog' },
          { name: post.title, path: `/blog/${post.slug}` },
        ])}
      />

      <header className={styles.stage} data-has-cover={hasCover || undefined}>
        <Container className={styles.stageGrid}>
          <div className={styles.copy}>
            <div className={styles.toolbar}>
              <BackLink href="/blog" tone="dark" className={styles.back} />
              <ShareButtons
                path={`/blog/${post.slug}`}
                title={post.title}
                text={post.excerpt}
                tone="dark"
                align="end"
                compact
                className={styles.share}
              />
            </div>

            <p className={styles.meta}>
              <span className={styles.metaLabel}>Блог</span>
              {date ? (
                <>
                  <span className={styles.metaDot} aria-hidden="true" />
                  <time dateTime={post.publishedAt || undefined}>{date}</time>
                </>
              ) : null}
            </p>

            <h1 className={styles.title}>{post.title}</h1>
            <p className={styles.lead}>{post.excerpt}</p>

            <div className={styles.actions}>
              <OpenLeadButton sourcePage={`/blog/${post.slug}`}>Оставить заявку</OpenLeadButton>
              <span className={styles.hint}>
                Минск от {formatMinOrder(minOrder)} руб. · район и магазин — по договорённости
              </span>
            </div>
          </div>

          {hasCover ? (
            <div className={styles.cover}>
              <AdaptiveImage
                media={cover}
                mobileMedia={coverMobile}
                prefer="desktop"
                mobilePrefer="tablet"
                fill
                alt={post.title}
                fallbackSrc={fallback}
                mobileFallbackSrc={fallback}
                className={styles.coverImg}
              />
            </div>
          ) : null}
        </Container>
      </header>

      <Container>
        <article className={styles.article}>
          <div className={styles.content}>{renderSimpleMarkdown(post.body)}</div>

          <aside className={styles.aside}>
            <p className={styles.asideTitle}>Нужен мастер на выезд?</p>
            <p className={styles.asideText}>
              Опишите задачу — согласуем объём и цену до старта работ.
            </p>
            <OpenLeadButton sourcePage={`/blog/${post.slug}`}>Оставить заявку</OpenLeadButton>
          </aside>
        </article>
      </Container>

      <Suspense fallback={<LeadSectionSkeleton />}>
        <LeadSection sourcePage={`/blog/${post.slug}`} title="Нужна помощь мастера?" />
      </Suspense>
    </>
  )
}
