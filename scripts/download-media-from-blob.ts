/**
 * Download all objects from the Vercel Blob store linked to BLOB_READ_WRITE_TOKEN
 * into ./media (for rollback to docker-compose / VPS local disk).
 *
 *   BLOB_READ_WRITE_TOKEN=... npx tsx scripts/download-media-from-blob.ts
 *
 * Optional — rewrite DB URLs to same-origin /api/media paths (remove BLOB_READ_WRITE_TOKEN first on target):
 *   DATABASE_URI=... PAYLOAD_SECRET=... npx tsx scripts/download-media-from-blob.ts --rewrite-db-urls
 */
import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { list } from '@vercel/blob'
import { getPayload } from 'payload'

import type { Media } from '../src/payload-types'
import config from '../src/payload.config'

const MEDIA_DIR = path.resolve(process.cwd(), 'media')
const rewriteDb = process.argv.includes('--rewrite-db-urls')

async function main() {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
  if (!token) {
    throw new Error('Set BLOB_READ_WRITE_TOKEN')
  }

  fs.mkdirSync(MEDIA_DIR, { recursive: true })

  let cursor: string | undefined
  let downloaded = 0

  do {
    const page = await list({ token, cursor, limit: 1000 })
    for (const item of page.blobs) {
      const filename = path.basename(item.pathname)
      const dest = path.join(MEDIA_DIR, filename)
      const res = await fetch(item.url)
      if (!res.ok) throw new Error(`Failed to fetch ${item.url}: ${res.status}`)
      const buf = Buffer.from(await res.arrayBuffer())
      fs.writeFileSync(dest, buf)
      downloaded++
      console.log(`↓ ${filename}`)
    }
    cursor = page.cursor
  } while (cursor)

  console.log(`Downloaded ${downloaded} file(s) to ${MEDIA_DIR}`)

  if (rewriteDb) {
    const payload = await getPayload({ config })
    const { docs } = await payload.find({ collection: 'media', limit: 5000, pagination: false })
    let patched = 0

    for (const doc of docs) {
      const filename = doc.filename
      if (!filename) continue

      const localUrl = `/api/media/file/${filename}`
      const data: { url: string; sizes?: Media['sizes'] } = { url: localUrl }

      const sizes = doc.sizes
      if (sizes && typeof sizes === 'object') {
        const nextSizes: NonNullable<Media['sizes']> = { ...sizes }
        for (const key of Object.keys(sizes) as (keyof NonNullable<Media['sizes']>)[]) {
          const sized = sizes[key]
          if (sized?.filename || sized?.url) {
            const sizedName = sized.filename || filename
            nextSizes[key] = { ...sized, url: `/api/media/file/${sizedName}` }
          }
        }
        data.sizes = nextSizes
      }

      await payload.update({
        collection: 'media',
        id: doc.id,
        data,
        overrideAccess: true,
      })
      patched++
    }

    console.log(`Rewrote URLs for ${patched} media document(s) to /api/media/file/...`)
    console.log('Deploy without BLOB_READ_WRITE_TOKEN so Payload serves files from ./media again.')
  } else {
    console.log(
      'DB URLs unchanged (still point at blob). Run with --rewrite-db-urls after download if you are switching back to local storage.',
    )
  }

  process.exit(0)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})