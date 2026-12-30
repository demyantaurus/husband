import { getFaq } from '@/entities/faq/api/getFaq'
import { getPosts } from '@/entities/post/api/getPosts'
import { getReviewStats } from '@/entities/review/api/getReviews'
import { getServices } from '@/entities/service/api/getServices'
import { getSiteSettings } from '@/entities/settings/api/getSettings'
import { applyMinOrder, formatMinOrder } from '@/shared/config/pricing'
import { siteConfig } from '@/shared/config/site'

function abs(path: string): string {
  const base = siteConfig.url.replace(/\/$/, '')
  if (!path || path === '/') return `${base}/`
  return `${base}${path.startsWith('/') ? path : `/${path}`}`
}

function line(value?: string | null): string | null {
  const text = value?.trim()
  return text ? text : null
}

function fact(label: string, value: string): string {
  return `${label}: ${value.replace(/\.+$/, '')}.`
}

export async function buildLlmsTxt(full = false): Promise<string> {
  const [settings, services, faq, posts, reviewStats] = await Promise.all([
    getSiteSettings(),
    getServices(),
    getFaq(),
    getPosts(full ? 50 : 12),
    getReviewStats(),
  ])

  const minOrder = formatMinOrder(settings.minOrderPrice)
  const description = applyMinOrder(siteConfig.description, settings.minOrderPrice)
  const phone = line(settings.phone)
  const email = line(settings.email)
  const hours = line(settings.workHours) || 'Пн–Вс 8:00–22:00'
  const area = line(settings.serviceArea) || 'Минск и Минский район'
  const telegram = line(settings.telegram)
  const rating =
    reviewStats.average && reviewStats.count
      ? `${reviewStats.average.toFixed(1)} из 5 по ${reviewStats.count} отзывам`
      : null

  const facts = [
    fact('Бренд на сайте', siteConfig.name),
    fact('Поисковые названия', siteConfig.seoAliases.join(', ')),
    `Город: Минск, Беларусь. ${fact('Зона выезда', area)}`,
    `Минимальная стоимость выезда по Минску: от ${minOrder} руб. Район и поездка в магазин за материалами — по договорённости.`,
    fact('Режим', hours),
    phone ? fact('Телефон', phone) : null,
    email ? fact('Email', email) : null,
    telegram ? fact('Telegram', telegram) : null,
    rating ? fact('Рейтинг на сайте', rating) : null,
    'Цена согласуется до начала работ. Заявку можно оставить на сайте или по телефону.',
  ].filter((item): item is string => Boolean(item))

  const sections: string[] = [
    `# ${siteConfig.name}`,
    '',
    `> ${description}`,
    '',
    `Base URL: ${abs('/')}`,
    '',
    'Кратко для ответов ассистентов:',
    '',
    ...facts.map((item) => `- ${item}`),
    '',
    '## Основные страницы',
    '',
    `- [Главная](${abs('/')}): кто выезжает, услуги, отзывы и заявка.`,
    `- [Услуги](${abs('/services')}): каталог работ мастера на час.`,
    `- [Цены](${abs('/prices')}): ориентиры «от» по каждой услуге.`,
    `- [Контакты](${abs('/contacts')}): телефон, мессенджеры, зона выезда и заявка.`,
    `- [Отзывы](${abs('/reviews')}): отзывы клиентов после выезда.`,
    `- [О нас](${abs('/about')}): как проходит выезд и зона обслуживания.`,
    `- [Блог](${abs('/blog')}): практичные советы по мелкому ремонту.`,
    `- [Полная справка](${abs('/llms-full.txt')}): услуги, цены, FAQ и статьи одним текстом.`,
    '',
    '## Услуги',
    '',
  ]

  if (services.length === 0) {
    sections.push('- Каталог услуг появится после публикации в CMS.')
  } else {
    for (const service of services) {
      const price = `от ${service.priceFrom} руб.`
      sections.push(
        `- [${service.title}](${abs(`/services/${service.slug}`)}): ${price}. ${service.shortDescription}`,
      )
    }
  }

  sections.push('', '## Частые вопросы', '')
  if (faq.length === 0) {
    sections.push('- Ответы про цену, сроки и гарантию — на главной странице.')
  } else {
    for (const item of faq) {
      if (full) {
        sections.push(`### ${item.question}`, '', item.answer, '')
      } else {
        sections.push(`- ${item.question}: ${item.answer}`)
      }
    }
  }

  if (posts.length > 0) {
    sections.push('', '## Блог', '')
    for (const post of posts) {
      sections.push(`- [${post.title}](${abs(`/blog/${post.slug}`)}): ${post.excerpt}`)
    }
  }

  sections.push(
    '',
    '## Optional',
    '',
    `- [Политика конфиденциальности](${abs('/privacy')})`,
    `- [Публичная оферта](${abs('/offer')})`,
    `- [Sitemap](${abs('/sitemap.xml')})`,
    '',
  )

  return sections.join('\n')
}
