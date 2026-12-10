import Link from "next/link";

import { getPosts } from "@/entities/post/api/getPosts";
import {
  defaultBlogSettings,
  getBlogSettings,
} from "@/entities/settings/api/getBlogSettings";
import { blogFallbackImageSrc } from "@/shared/lib/blog-fallback-image";
import { formatDate } from "@/shared/lib/format";
import { asMedia } from "@/shared/lib/media";
import { AdaptiveImage } from "@/shared/ui/AdaptiveImage";
import { Container } from "@/shared/ui/Container";
import { LeadSection } from "@/widgets/lead-section";

import styles from "./BlogPage.module.css";

export async function BlogPage() {
  const [settings, posts] = await Promise.all([
    getBlogSettings(),
    getPosts(24),
  ]);

  return (
    <>
      <div className={styles.intro}>
        <Container>
          <h1>{settings.title || defaultBlogSettings.title}</h1>
          <p>{settings.lead || defaultBlogSettings.lead}</p>
        </Container>
      </div>

      <Container>
        {posts.length === 0 ? (
          <p className={styles.empty}>Статьи появятся после публикации.</p>
        ) : (
          <ul className={styles.list}>
            {posts.map((post) => {
              const fallback = blogFallbackImageSrc(post.slug);
              const date = formatDate(post.publishedAt);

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
              );
            })}
          </ul>
        )}
      </Container>

      <LeadSection sourcePage="/blog" title="Нужен мастер на выезд?" />
    </>
  );
}
