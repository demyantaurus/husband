/**
 * Vercel build entrypoint. Runs `payload migrate` when possible, then `npm run build`.
 *
 * Some Neon/Vercel setups cannot reach Postgres from the build VM (timeouts). By default
 * we log and continue so preview deploys succeed; set REQUIRE_PAYLOAD_MIGRATE_ON_BUILD=1
 * to fail the build if migrate fails.
 *
 * Skip migrate entirely: SKIP_PAYLOAD_MIGRATE_ON_BUILD=1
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
  try {
    run('npx payload migrate')
    console.log('[vercel-build] Migrations applied')
  } catch {
    const msg =
      '[vercel-build] payload migrate failed (often Neon unreachable from Vercel build). ' +
      'Run `npm run migrate` locally against the same DATABASE_URL, or fix Neon network access. ' +
      'Set REQUIRE_PAYLOAD_MIGRATE_ON_BUILD=1 to fail builds when migrate fails.'
    if (process.env.REQUIRE_PAYLOAD_MIGRATE_ON_BUILD === '1') {
      console.error(msg)
      process.exit(1)
    }
    console.warn(msg)
  }
}

run('npm run build')