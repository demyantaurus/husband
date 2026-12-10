/**
 * Upload files from ./media to Vercel Blob and align Payload `media` rows by filename.
 *
 * Usage (from project root, with Neon/local DB + blob token):
 *   BLOB_READ_WRITE_TOKEN=... DATABASE_URI=... PAYLOAD_SECRET=... npx tsx scripts/upload-media-to-blob.ts
 *
 * Requires @vercel/blob and Payload configured with vercelBlobStorage (BLOB_READ_WRITE_TOKEN set).
 */
import 'dotenv/config'
import fs from 'fs'
import path from 'path'
import { put } from '@vercel/blob'
import { getPayload } from 'payload'

import config from '../src/payload.config'

const MEDIA_DIR = path.resolve(process.cwd(), 'media')

function listFilesRecursive(dir: string): string[] {
  if (!fs.existsSync(dir)) return []
  const out: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...listFilesRecursive(full))
    else if (entry.isFile()) out.push(full)
  }
  return out
}

async function main() {
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
  if (!token) {
    throw new Error('Set BLOB_READ_WRITE_TOKEN')
  }

  const files = listFilesRecursive(MEDIA_DIR)
  if (!files.length) {
    console.log('No files in media/ — nothing to upload.')
    return
  }

  const payload = await getPayload({ config })
  const { docs } = await payload.find({ collection: 'media', limit: 5000, pagination: false })

  const byFilename = new Map<string, (typeof docs)[number]>()
  for (const doc of docs) {
    if (doc.filename) byFilename.set(doc.filename, doc)
  }

  let uploaded = 0
  let updated = 0

  for (const filePath of files) {
    const filename = path.basename(filePath)
    const doc = byFilename.get(filename)
    const body = fs.readFileSync(filePath)
    const contentType = guessMime(filename)

    const blob = await put(filename, body, {
      access: 'public',
      token,
      contentType,
      addRandomSuffix: false,
    })

    uploaded++
    console.log(`↑ ${filename} → ${blob.url}`)

    if (doc) {
      await payload.update({
        collection: 'media',
        id: doc.id,
        data: {
          url: blob.url,
          filename,
        },
        overrideAccess: true,
      })
      updated++
    }
  }

  console.log(`Done. Uploaded ${uploaded} file(s), updated ${updated} media row(s).`)
  console.log(
    'Note: image size variants in DB may still point at old URLs until re-saved in admin or re-seeded.',
  )
  process.exit(0)
}

function guessMime(filename: string): string | undefined {
  const ext = path.extname(filename).toLowerCase()
  if (ext === '.webp') return 'image/webp'
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg'
  if (ext === '.png') return 'image/png'
  if (ext === '.gif') return 'image/gif'
  return undefined
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})