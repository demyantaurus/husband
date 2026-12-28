import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { ru } from '@payloadcms/translations/languages/ru'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Announcements } from './payload/collections/Announcements'
import { Blacklist } from './payload/collections/Blacklist'
import { Customers } from './payload/collections/Customers'
import { Faq } from './payload/collections/Faq'
import { Leads } from './payload/collections/Leads'
import { Media } from './payload/collections/Media'
import { Posts } from './payload/collections/Posts'
import { PromoCodes } from './payload/collections/PromoCodes'
import { PushCampaigns } from './payload/collections/PushCampaigns'
import { PushSubscriptions } from './payload/collections/PushSubscriptions'
import { ExternalReviews } from './payload/collections/ExternalReviews'
import { ReviewSources } from './payload/collections/ReviewSources'
import { Reviews } from './payload/collections/Reviews'
import { ServiceCategories } from './payload/collections/ServiceCategories'
import { Services } from './payload/collections/Services'
import { Users } from './payload/collections/Users'
import { BlogSettings } from './payload/globals/BlogSettings'
import { HomeContent } from './payload/globals/HomeContent'
import { ReviewMonitor } from './payload/globals/ReviewMonitor'
import { SeoDefaults } from './payload/globals/SeoDefaults'
import { SiteSettings } from './payload/globals/SiteSettings'
import { payloadSmtpEmail } from './payload/email/smtp'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const blobToken = process.env.BLOB_READ_WRITE_TOKEN
const email = await payloadSmtpEmail()

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' – Мастер на час',
      description: 'Кабинет бригады: заявки, услуги, контент',
    },
    suppressHydrationWarning: true,
    timezones: {
      defaultTimezone: process.env.PAYLOAD_ADMIN_TIMEZONE || 'Europe/Minsk',
    },
    components: {
      graphics: {
        Logo: '/payload/admin/AdminLogo#AdminLogo',
        Icon: '/payload/admin/AdminIcon#AdminIcon',
      },
      beforeLogin: ['/payload/admin/AdminLoginIntro#AdminLoginIntro'],
      beforeDashboard: ['/payload/admin/AdminDashboardBanner#AdminDashboardBanner'],
      afterNavLinks: [
        '/payload/admin/OrderStatsNavLink#OrderStatsNavLink',
        '/payload/admin/ExternalReviewsNavLink#ExternalReviewsNavLink',
      ],
      views: {
        orderStats: {
          Component: '/payload/admin/OrderStatsView#OrderStatsView',
          path: '/order-stats',
          meta: {
            title: 'Статистика заказов',
            description: 'Свод по заявкам, суммам, статусам и источникам',
          },
        },
        externalReviews: {
          Component: '/payload/admin/ExternalReviewsView#ExternalReviewsView',
          path: '/external-reviews',
          meta: {
            title: 'Отзывы с площадок',
            description: 'Сводка отзывов с Куфара, Онлайнера и других площадок',
          },
        },
      },
    },
  },
  i18n: {
    supportedLanguages: { ru },
    fallbackLanguage: 'ru',
  },
  collections: [
    Users,
    Media,
    ServiceCategories,
    Services,
    Reviews,
    ReviewSources,
    ExternalReviews,
    Posts,
    Faq,
    Customers,
    Leads,
    PromoCodes,
    Blacklist,
    Announcements,
    PushCampaigns,
    PushSubscriptions,
  ],
  globals: [SiteSettings, SeoDefaults, HomeContent, BlogSettings, ReviewMonitor],
  editor: lexicalEditor(),
  email,
  secret: process.env.PAYLOAD_SECRET || 'dev-only-change-me-secret-min-32-chars!!',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      // Vercel/Neon often use DATABASE_URL; local/docker use DATABASE_URI.
      connectionString: process.env.DATABASE_URI || process.env.DATABASE_URL || '',
    },
    migrationDir: path.resolve(dirname, 'migrations'),
    // Only when explicitly requested – interactive Drizzle prompts hang headless runs
    push: process.env.PAYLOAD_PUSH_SCHEMA === 'true',
    // Applied automatically on serverless cold starts when NODE_ENV=production (Vercel/docker app).
    prodMigrations: migrations,
  }),
  sharp,
  plugins: [
    vercelBlobStorage({
      // Without token → local disk (docker/dev). With token → durable Blob on Vercel.
      enabled: Boolean(blobToken),
      collections: {
        media: true,
      },
      token: blobToken,
      // Bypass Vercel serverless 4.5MB body limit for admin uploads
      clientUploads: true,
      addRandomSuffix: true,
    }),
  ],
})
