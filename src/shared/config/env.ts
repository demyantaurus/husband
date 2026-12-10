/**
 * Runtime/build-time env helpers. Vercel-only behavior is gated on env vars
 * (BLOB_READ_WRITE_TOKEN, VERCEL, DATABASE_URL, etc.), not on imports from `vercel/*`.
 */

export function isVercelRuntime(): boolean {
  return process.env.VERCEL === '1'
}

export function isVercelBlobStorageEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim())
}

/** Postgres connection string: project convention first, then Vercel Marketplace names. */
export function databaseUri(): string {
  const explicit = process.env.DATABASE_URI?.trim()
  if (explicit) return explicit

  // Payload CLI sets PAYLOAD_MIGRATING during `payload migrate` (Vercel build).
  // Neon recommends the direct / non-pooled URL for schema migrations.
  if (process.env.PAYLOAD_MIGRATING === 'true') {
    return (
      process.env.DATABASE_URL_UNPOOLED?.trim() ||
      process.env.POSTGRES_URL_NON_POOLING?.trim() ||
      process.env.DATABASE_URL?.trim() ||
      process.env.POSTGRES_URL?.trim() ||
      ''
    )
  }

  return (
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    ''
  )
}

/**
 * Canonical public site URL for metadata, JSON-LD, and absolute links.
 * Injected via next.config `env` on Vercel builds when NEXT_PUBLIC_SITE_URL is unset.
 */
export function resolvePublicSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (explicit) return explicit.replace(/\/$/, '')

  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim()
  if (production) return `https://${production.replace(/^https?:\/\//, '')}`

  const preview = process.env.VERCEL_URL?.trim()
  if (preview) return `https://${preview.replace(/^https?:\/\//, '')}`

  return 'http://localhost:3000'
}

/** Hostname of the Vercel Blob store when token is set (for next/image remotePatterns). */
export function vercelBlobStoreHostname(): string | null {
  const raw = process.env.BLOB_STORE_HOSTNAME?.trim()
  if (raw) return raw.replace(/^https?:\/\//, '').split('/')[0] || null

  // Default public store host pattern when using @vercel/blob without custom store id
  if (isVercelBlobStorageEnabled()) {
    return '**.public.blob.vercel-storage.com'
  }

  return null
}

/**
 * @payloadcms/db-postgres `connectWithReconnect` keeps one `pool.connect()` client for
 * error handling while Drizzle runs queries — `max: 1` deadlocks (pool acquire timeout).
 */
function postgresPoolMax(minimum: number): number {
  const configured = Number(process.env.PG_POOL_MAX)
  const value = Number.isFinite(configured) && configured > 0 ? configured : minimum
  return Math.max(minimum, value)
}

export function buildPostgresPoolOptions(): {
  connectionString: string
  max?: number
  idleTimeoutMillis?: number
  connectionTimeoutMillis?: number
  allowExitOnIdle?: boolean
} {
  const connectionString = databaseUri()
  const migrating = process.env.PAYLOAD_MIGRATING === 'true'

  if (migrating) {
    return {
      connectionString,
      max: postgresPoolMax(2),
      connectionTimeoutMillis: Number(process.env.PG_CONNECT_TIMEOUT_MS || '120000'),
    }
  }

  const serverless =
    isVercelRuntime() ||
    /--pooler|neon\.tech/i.test(connectionString) ||
    process.env.PAYLOAD_SERVERLESS_POOL === 'true'

  if (!serverless) {
    return { connectionString }
  }

  return {
    connectionString,
    max: postgresPoolMax(2),
    idleTimeoutMillis: Number(process.env.PG_IDLE_TIMEOUT_MS || '5000'),
    connectionTimeoutMillis: Number(process.env.PG_CONNECT_TIMEOUT_MS || '10000'),
    allowExitOnIdle: true,
  }
}