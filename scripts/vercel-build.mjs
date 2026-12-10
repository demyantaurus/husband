/**
 * Vercel build entrypoint: `payload migrate` (required when DB env present), then `npm run build`.
 *
 * Escape hatch: SKIP_PAYLOAD_MIGRATE_ON_BUILD=1 (no DB yet, or migrate run manually).
 */
import { execSync } from 'node:child_process'

function hasDatabaseEnv() {
  return Boolean(
    process.env.DATABASE_URI?.trim() ||
      process.env.DATABASE_URL?.trim() ||
      process.env.POSTGRES_URL?.trim() ||
      process.env.DATABASE_URL_UNPOOLED?.trim() ||
      process.env.POSTGRES_URL_NON_POOLING?.trim(),
  )
}

function run(cmd) {
  execSync(cmd, { stdio: 'inherit' })
}

if (process.env.SKIP_PAYLOAD_MIGRATE_ON_BUILD === '1') {
  console.log('[vercel-build] SKIP_PAYLOAD_MIGRATE_ON_BUILD=1 — skipping payload migrate')
} else if (!hasDatabaseEnv()) {
  console.log('[vercel-build] No DATABASE_* / POSTGRES_* env — skipping payload migrate')
} else {
  console.log('[vercel-build] Running payload migrate…')
  run('npx payload migrate')
  console.log('[vercel-build] Migrations applied')
}

run('npm run build')