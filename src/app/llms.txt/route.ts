import { buildLlmsTxt } from '@/shared/lib/llms-txt'

export const revalidate = 60

export async function GET() {
  const body = await buildLlmsTxt(false)
  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  })
}
