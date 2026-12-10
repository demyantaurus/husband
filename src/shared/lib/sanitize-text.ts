/** Strip HTML/script-ish content from plain-text fields (anti-XSS for stored strings). */
export function sanitizePlainText(input: string, maxLength = 2000): string {
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim()
    .slice(0, maxLength)
}
