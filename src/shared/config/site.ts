import { resolvePublicSiteUrl } from './env'

export const siteConfig = {
  name: 'Мастер на час',
  shortName: 'Мастер на час',
  /** Search / SEO aliases people still type */
  seoAliases: [
    'мастер на час',
    'муж на час',
    'мастер на дом',
    'муж на дом',
    'выездной мастер',
    'мастер на час Минск',
    'муж на час Минск',
    'мастер на час Минский район',
  ] as const,
  description:
    'Мастер на час в Минске и Минском районе: сантехника, электрика, сборка мебели и мелкий бытовой ремонт. Минимальная стоимость выезда по г. Минску — 50 руб., по Минскому району уточняйте индивидуально. Также при необходимости оговаривается поездка в магазин за материалами.' as string,
  locale: 'ru_RU' as const,
  language: 'ru' as const,
  url: resolvePublicSiteUrl(),
}

export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const
