import Link from "next/link";

import { formatPriceFrom } from "@/shared/lib/format";
import type { MediaLike } from "@/shared/lib/media";
import { serviceFallbackImageSrc } from "@/shared/lib/service-fallback-image";
import { AdaptiveImage } from "@/shared/ui/AdaptiveImage";
import { Section } from "@/shared/ui/Section";

import styles from "./ServicesGrid.module.css";

export type ServiceCard = {
  id: string | number;
  title: string;
  slug: string;
  shortDescription: string;
  priceFrom: number;
  image?: MediaLike;
  imageMobile?: MediaLike;
  categoryTitle?: string | null;
};

type ServicesGridProps = {
  services: ServiceCard[];
  title?: string;
  lead?: string;
  id?: string;
  showAllLink?: boolean;
};

export function ServicesGrid({
  services,
  title = "Что починим на выезде",
  lead = "Выберите задачу или опишите проблему в заявке – подскажем, что нужно для работы.",
  id = "services",
  showAllLink = false,
}: ServicesGridProps) {
  return (
    <Section id={id} title={title} lead={lead}>
      {services.length === 0 ? (
        <p className={styles.empty}>
          Услуги появятся после наполнения в кабинете администратора.
        </p>
      ) : (
        <ul className={styles.grid}>
          {services.map((service) => (
            <li key={service.id} className={styles.item}>
              <Link href={`/services/${service.slug}`} className={styles.card}>
                <div className={styles.media}>
                  <div className={styles.mediaImg}>
                    <AdaptiveImage
                      media={service.image ?? null}
                      mobileMedia={service.imageMobile ?? null}
                      prefer="card"
                      mobilePrefer="card"
                      sizes="(max-width: 768px) 100vw, 33vw"
                      alt={service.title}
                      fallbackSrc={serviceFallbackImageSrc(service.slug)}
                      mobileFallbackSrc={serviceFallbackImageSrc(service.slug)}
                    />
                  </div>
                </div>
                <div className={styles.body}>
                  {service.categoryTitle ? (
                    <p className={styles.category}>{service.categoryTitle}</p>
                  ) : null}
                  <h3>{service.title}</h3>
                  <p className={styles.desc}>{service.shortDescription}</p>
                  <div className={styles.footer}>
                    <p className={styles.price}>
                      <span className={styles.priceEm}>
                        {formatPriceFrom(service.priceFrom)}
                      </span>
                    </p>
                    <span className={styles.more}>Подробнее</span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {showAllLink ? (
        <p className={styles.all}>
          <Link href="/services">Все услуги</Link>
        </p>
      ) : null}
    </Section>
  );
}
