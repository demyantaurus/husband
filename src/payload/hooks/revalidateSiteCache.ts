import { revalidateTag } from 'next/cache'

type HookArgs = {
  doc?: unknown
}

export function revalidateSiteCache(...tags: string[]) {
  return async (args?: HookArgs) => {
    for (const tag of tags) {
      try {
        revalidateTag(tag, 'max')
      } catch {
        /* Payload CLI and seed scripts run outside the Next.js cache */
      }
    }
    return args?.doc
  }
}
