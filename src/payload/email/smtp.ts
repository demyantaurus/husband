import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import type { EmailAdapter } from 'payload'

function env(name: string): string | undefined {
  const value = process.env[name]?.trim()
  return value || undefined
}

/** Returns a Payload email adapter when SMTP_HOST is set; otherwise undefined (console fallback). */
export async function payloadSmtpEmail(): Promise<EmailAdapter | undefined> {
  const host = env('SMTP_HOST')
  if (!host) return undefined

  const port = Number(env('SMTP_PORT') || '587')
  const user = env('SMTP_USER')
  const pass = process.env.SMTP_PASS
  const secure =
    env('SMTP_SECURE') === 'true' || env('SMTP_SECURE') === '1' || (Number.isFinite(port) && port === 465)

  const defaultFromAddress = env('SMTP_FROM_ADDRESS') || env('SMTP_FROM') || user || 'noreply@localhost'
  const defaultFromName = env('SMTP_FROM_NAME') || 'Мастер на час'

  const skipVerify =
    env('SMTP_SKIP_VERIFY') === 'true' ||
    env('SMTP_SKIP_VERIFY') === '1' ||
    process.env.VERCEL === '1' ||
    process.env.NODE_ENV === 'production'

  return nodemailerAdapter({
    defaultFromAddress,
    defaultFromName,
    skipVerify,
    transportOptions: {
      host,
      port,
      secure,
      auth: user && pass ? { user, pass } : undefined,
    },
  })
}