import type { GlobalConfig } from "payload";

import { CMS_TAGS } from "@/shared/api/cms-cache";

import { authenticated } from "../access";
import { revalidateSiteCache } from "../hooks/revalidateSiteCache";

export const SeoDefaults: GlobalConfig = {
  slug: "seo-defaults",
  label: "SEO по умолчанию",
  admin: {
    group: "Настройки",
  },
  access: {
    read: () => true,
    update: authenticated,
  },
  hooks: {
    afterChange: [revalidateSiteCache(CMS_TAGS.seo)],
  },
  fields: [
    {
      name: "titleTemplate",
      type: "text",
      label: "Шаблон title",
      defaultValue: "%s – Мастер на час",
      admin: {
        description: "Используйте %s для названия страницы",
      },
    },
    {
      name: "defaultDescription",
      type: "textarea",
      label: "Description по умолчанию",
      defaultValue:
        "Мастер на час в Минске и Минском районе: бытовой ремонт, электрика, сборка мебели и другие работы. Минимальная стоимость выезда по г. Минску — 50 руб., по Минскому району уточняйте индивидуально. Также при необходимости оговаривается поездка в магазин за материалами.",
    },
    {
      name: "keywords",
      type: "textarea",
      label: "Ключевые фразы (через запятую)",
      defaultValue:
        "мастер на час, муж на час, мастер на дом, муж на дом, выездной мастер, мастер на час Минск, муж на час Минск, мастер на час Минский район, сантехник на дом, электрик на дом, сборка мебели",
      admin: {
        description:
          "Только для поиска: все варианты запросов (в т.ч. «муж на час»). На сайте в текстах бренд – «Мастер на час».",
      },
    },
    {
      name: "ogImage",
      type: "upload",
      relationTo: "media",
      label: "OG-изображение",
    },
  ],
};
