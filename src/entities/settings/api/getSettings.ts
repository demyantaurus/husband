import { cache } from "react";

import { cmsCache, CMS_TAGS } from "@/shared/api/cms-cache";
import { withMinOrder } from "@/shared/api/minOrder";
import { getPayloadClient } from "@/shared/api/payload";
import { applyMinOrder, MIN_VISIT_MINSK_BYN, resolveMinOrder } from "@/shared/config/pricing";
import { siteConfig } from "@/shared/config/site";

const defaultSiteSettings = {
  phone: "+375 (29) 000-00-00",
  phoneHref: "+375290000000",
  whatsapp: null as string | null,
  telegram: null as string | null,
  email: "info@masterna-chas.by",
  address: null as string | null,
  workHours: "Пн–Вс 8:00–22:00",
  serviceArea:
    "Минск и Минский р-н. Минимальная стоимость выезда по г. Минску — 50 руб., по Минскому району уточняйте индивидуально. Также при необходимости оговаривается поездка в магазин за материалами.",
  minOrderPrice: MIN_VISIT_MINSK_BYN,
  legalName: null as string | null,
  inn: null as string | null,
  nailPromo: {
    enabled: true,
    discountPercent: 10,
    hitsRequired: 5,
  },
  loyaltyDiscount: {
    enabled: true,
    tiers: [
      { minClosedOrders: 3, discountPercent: 5 },
      { minClosedOrders: 5, discountPercent: 7 },
      { minClosedOrders: 10, discountPercent: 10 },
    ],
  },
};

const defaultSeo = {
  titleTemplate: `%s – ${siteConfig.name}`,
  defaultDescription: siteConfig.description,
  keywords: siteConfig.seoAliases.join(", "),
  ogImage: null as null,
};

export const defaultHome = {
  topBar: {
    badge: "Сегодня",
    promo: "Минск от 50 руб. · Минский р-н — индивидуально",
    cta: "Оставить заявку",
  },
  hero: {
    brand: siteConfig.name,
    title: "Мастер на дом – когда дома что-то сломалось",
    lead: "Опишите задачу. Уточним объём, согласуем цену до старта и приедем в удобное окно.",
    image: null as null,
    primaryCta: "Оставить заявку",
    secondaryCta: "Смотреть услуги",
    trustItems: [
      { text: "Минск — выезд от 50 руб." },
      { text: "Цена до старта работ" },
      { text: "Гарантия на результат" },
      { text: "Несколько задач за один выезд" },
    ],
  },
  services: {
    title: "Что починим на выезде",
    lead: "Выберите задачу или опишите проблему в заявке – подскажем, что нужно для работы.",
  },
  how: {
    title: "Как проходит выезд",
    lead: "Короткий понятный процесс без сюрпризов по цене.",
    steps: [
      {
        title: "Заявка",
        text: "Оставьте телефон или опишите задачу на сайте.",
      },
      {
        title: "Уточнение",
        text: "Согласуем объём, материалы и цену до старта.",
      },
      { title: "Выезд", text: "Мастер приедет в согласованное окно." },
      {
        title: "Результат",
        text: "Сделаем работу, проверим и уберём за собой.",
      },
    ],
  },
  reviews: {
    title: "Отзывы",
    lead: "Что говорят клиенты, когда мастер уже уехал.",
  },
  reviewForm: {
    title: "Оставить отзыв",
    lead: "Расскажите, как прошёл выезд. Опубликуем после проверки.",
  },
  faq: {
    title: "Частые вопросы",
    lead: "Цена, сроки выезда и гарантия – коротко.",
  },
  lead: {
    title: "Вызвать мастера",
    lead: "Перезвоним, уточним задачу и предложим окно выезда.",
    asideTitle: "Как работаем",
    benefits: [
      { label: "До выезда", value: "Минск от 50 руб., район — индивидуально" },
      { label: "На объекте", value: "Аккуратно в жилом доме" },
      { label: "После", value: "Проверка и гарантия на результат" },
    ],
  },
  about: {
    title: "Надёжный мастер без лишней суеты",
    text: "Берём бытовые задачи под ключ: от протечки и розетки до сборки шкафа.",
  },
};

async function loadSiteSettings() {
  const payload = await getPayloadClient();
  const settings = await payload.findGlobal({ slug: "site-settings" });
  const minOrderPrice = resolveMinOrder(settings.minOrderPrice);
  return {
    ...settings,
    minOrderPrice,
    serviceArea: settings.serviceArea
      ? applyMinOrder(settings.serviceArea, minOrderPrice)
      : settings.serviceArea,
  };
}

export const getSiteSettings = cache(async () => {
  try {
    return await cmsCache(loadSiteSettings, ["site-settings"], [CMS_TAGS.settings]);
  } catch {
    return defaultSiteSettings;
  }
});

async function loadSeoDefaults() {
  const payload = await getPayloadClient();
  return await withMinOrder(await payload.findGlobal({ slug: "seo-defaults" }));
}

export const getSeoDefaults = cache(async () => {
  try {
    return await cmsCache(loadSeoDefaults, ["seo-defaults"], [CMS_TAGS.seo, CMS_TAGS.settings]);
  } catch {
    return withMinOrder(defaultSeo);
  }
});

async function loadHomeContent() {
  const payload = await getPayloadClient();
  return await withMinOrder(await payload.findGlobal({ slug: "home-content", depth: 2 }));
}

export const getHomeContent = cache(async () => {
  try {
    return await cmsCache(loadHomeContent, ["home-content"], [CMS_TAGS.home, CMS_TAGS.settings]);
  } catch {
    return withMinOrder(defaultHome);
  }
});
