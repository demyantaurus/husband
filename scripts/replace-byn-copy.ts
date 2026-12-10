import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

function replaceByn(text: string): string {
  return text.replaceAll('BYN', 'руб.').replaceAll('руб..', 'руб.')
}

async function main() {
  const payload = await getPayload({ config })

  const faq = await payload.find({ collection: 'faq', limit: 50 })
  for (const item of faq.docs) {
    if (typeof item.answer !== 'string' || !item.answer.includes('BYN')) continue
    const answer = replaceByn(item.answer)
    await payload.update({ collection: 'faq', id: item.id, data: { answer } })
    console.log('faq', item.id)
  }

  const posts = await payload.find({ collection: 'posts', limit: 50 })
  for (const post of posts.docs) {
    const patch: Record<string, string> = {}
    if (typeof post.body === 'string' && post.body.includes('BYN')) {
      patch.body = replaceByn(post.body)
    }
    if (typeof post.excerpt === 'string' && post.excerpt.includes('BYN')) {
      patch.excerpt = replaceByn(post.excerpt)
    }
    if (Object.keys(patch).length === 0) continue
    await payload.update({ collection: 'posts', id: post.id, data: patch })
    console.log('post', post.slug)
  }

  console.log('done')
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
