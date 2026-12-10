type ClassValue = string | false | null | undefined

/** Minimal className joiner without extra deps. */
export function cn(...parts: ClassValue[]): string {
  return parts.filter(Boolean).join(' ')
}
