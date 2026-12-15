/**
 * Uploads /public/images/blog/*.jpg into Payload Media and sets posts.cover.
 *
 * On Vercel media files are ephemeral (no Blob), so after upload we rewrite
 * media URLs to the public static paths that ship with the deploy.
 *
 * Run: npx tsx scripts/seed-blog-covers.ts
 * Prod: DATABASE_URL=... PAYLOAD_SECRET=... npx tsx scripts/seed-blog-covers.ts
 */
import 'dotenv/config'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { getPayload, type Payload } from 'payload'
import sharp from 'sharp'

import config from '../src/payload.config'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')

/** slug → public filename (same map as blog-fallback-image.ts) */
const COVERS: Record<string, { file: string; alt: string }> = {
  'chto-uspeet-master-za-odin-vyezd': {
    file: 'blog-odin-vyezd.jpg',
    alt: 'Мелкий ремонт за один выезд мастера',
  },
  'kak-vybrat-mastera-na-chas': {
    file: 'blog-vybor-mastera.jpg',
    alt: 'Выбор мастера на час',
  },
  'zamena-smesitelya-samomu-ili-master': {
    file: 'blog-smesitel.jpg',
    alt: 'Замена смесителя',
  },
  'kak-bezopasno-povesit-polku': {
    file: 'blog-polki.jpg',
    alt: 'Навеска полок',
  },
  'skolko-stoit-master-na-chas-minsk': {
    file: 'blog-ceny.jpg',
    alt: 'Цены на мастера на час в Минске',
  },
  'podgotovka-kvartiry-k-vizitu-mastera': {
    file: 'blog-podgotovka-vizitu.jpg',
    alt: 'Подготовка квартиры к визиту мастера',
  },
  'podklyuchenie-stiralnoj-mashiny': {
    file: 'blog-stiralnaya.jpg',
    alt: 'Подключение стиральной машины',
  },
  'kronshtejn-tv-na-stenu': {
    file: 'blog-kronshtejn-tv.jpg',
    alt: 'Кронштейн ТВ на стену',
  },
  'regulirovka-mezhkomnatnoj-dveri': {
    file: 'blog-dver.jpg',
    alt: 'Регулировка межкомнатной двери',
  },
  'zasor-rakoviny-do-mastera': {
    file: 'blog-zasor.jpg',
    alt: 'Засор раковины',
  },
  'sborka-korpusnoj-mebeli-sovety': {
    file: 'blog-sborka-mebeli.jpg',
    alt: 'Сборка корпусной мебели',
  },
  'ustanovka-karniza-shtory': {
    file: 'blog-karniz.jpg',
    alt: 'Установка карниза для штор',
  },
  'kakie-foto-prilozhit-k-zayavke': {
    file: 'blog-foto-zayavka.jpg',
    alt: 'Фото к заявке мастеру',
  },
  'zamena-zamka-i-ruchki': {
    file: 'blog-zamok.jpg',
    alt: 'Замена замка и ручки',
  },
  'materialy-kupit-samim-ili-master': {
    file: 'blog-materialy.jpg',
    alt: 'Материалы: купить самим или с мастером',
  },
}

function publicUrl(filename: string): string {
  return `/images/blog/${filename}`
}

async function ensureCoverMedia(
  payload: Payload,
  filename: string,
  alt: string,
): Promise<number | null> {
  const filePath = path.join(root, 'public', 'images', 'blog', filename)
  if (!existsSync(filePath)) {
    console.warn('missing file', filename)
    return null
  }

  const buffer = readFileSync(filePath)
  const meta = await sharp(buffer).metadata()
  const width = meta.width || 1200
  const height = meta.height || 800
  const url = publicUrl(filename)

  const existing = await payload.find({
    collection: 'media',
    where: { filename: { equals: filename } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })

  let mediaId: number

  if (existing.docs[0]) {
    mediaId = Number(existing.docs[0].id)
  } else {
    const media = await payload.create({
      collection: 'media',
      data: { alt },
      file: {
        data: buffer,
        mimetype: 'image/jpeg',
        name: filename,
        size: buffer.length,
      },
      overrideAccess: true,
    })
    mediaId = Number(media.id)
  }

  // Point CMS URLs at public static assets (work on Vercel without Blob).
  await payload.update({
    collection: 'media',
    id: mediaId,
    overrideAccess: true,
    data: {
      alt,
      url,
      filename,
      mimeType: 'image/jpeg',
      filesize: buffer.length,
      width,
      height,
      sizes: {
        thumbnail: { url, width: Math.min(400, width), height: Math.min(300, height), mimeType: 'image/jpeg', filesize: buffer.length, filename },
        card: { url, width: Math.min(768, width), height: null, mimeType: 'image/jpeg', filesize: buffer.length, filename },
        tablet: { url, width: Math.min(1024, width), height: null, mimeType: 'image/jpeg', filesize: buffer.length, filename },
        desktop: { url, width: Math.min(1920, width), height: null, mimeType: 'image/jpeg', filesize: buffer.length, filename },
      },
    } as never,
  })

  return mediaId
}

async function main() {
  const payload = await getPayload({ config })

  for (const [slug, cover] of Object.entries(COVERS)) {
    const found = await payload.find({
      collection: 'posts',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const post = found.docs[0]
    if (!post) {
      console.warn('missing post', slug)
      continue
    }

    const mediaId = await ensureCoverMedia(payload, cover.file, cover.alt)
    if (!mediaId) continue

    await payload.update({
      collection: 'posts',
      id: post.id,
      overrideAccess: true,
      data: { cover: mediaId },
      context: { skipTelegramHook: true },
    })

    console.log('cover set', slug, `media#${mediaId}`, publicUrl(cover.file))
  }

  console.log('Seed blog covers completed:', Object.keys(COVERS).length)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
