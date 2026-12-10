import { getPayloadClient } from '@/shared/api/payload'

export const defaultBlogSettings = {
  title: 'Блог мастера на час',
  lead: 'Практичные советы по мелкому ремонту, выбору мастера и подготовке к выезду в Минске.',
}

export async function getBlogSettings() {
  try {
    const payload = await getPayloadClient()
    return await payload.findGlobal({ slug: 'blog-settings' })
  } catch {
    return defaultBlogSettings
  }
}
