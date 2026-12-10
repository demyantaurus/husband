import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

const EM = '\u2014'
const EN = '\u2013'

function replaceDashes(value: string): string {
  return value.includes(EM) ? value.split(EM).join(EN) : value
}

async function main() {
  const payload = await getPayload({ config })
  let updated = 0

  const faq = await payload.find({ collection: 'faq', limit: 100 })
  for (const item of faq.docs) {
    const patch: Record<string, string> = {}
    if (typeof item.question === 'string' && item.question.includes(EM)) {
      patch.question = replaceDashes(item.question)
    }
    if (typeof item.answer === 'string' && item.answer.includes(EM)) {
      patch.answer = replaceDashes(item.answer)
    }
    if (!Object.keys(patch).length) continue
    await payload.update({ collection: 'faq', id: item.id, data: patch })
    updated += 1
    console.log('faq', item.id)
  }

  const posts = await payload.find({ collection: 'posts', limit: 100 })
  for (const post of posts.docs) {
    const patch: Record<string, string> = {}
    for (const key of ['title', 'excerpt', 'body'] as const) {
      const value = post[key]
      if (typeof value === 'string' && value.includes(EM)) {
        patch[key] = replaceDashes(value)
      }
    }
    if (!Object.keys(patch).length) continue
    await payload.update({ collection: 'posts', id: post.id, data: patch })
    updated += 1
    console.log('post', post.slug)
  }

  const reviews = await payload.find({ collection: 'reviews', limit: 100 })
  for (const review of reviews.docs) {
    if (typeof review.text !== 'string' || !review.text.includes(EM)) continue
    await payload.update({
      collection: 'reviews',
      id: review.id,
      data: { text: replaceDashes(review.text) },
      context: { skipTelegramHook: true },
    })
    updated += 1
    console.log('review', review.id)
  }

  const home = await payload.findGlobal({ slug: 'home-content' })
  const homePatch: Record<string, unknown> = {}
  if (home.hero?.title?.includes(EM) || home.hero?.lead?.includes(EM)) {
    homePatch.hero = {
      ...home.hero,
      title: home.hero?.title ? replaceDashes(home.hero.title) : home.hero?.title,
      lead: home.hero?.lead ? replaceDashes(home.hero.lead) : home.hero?.lead,
    }
  }
  if (home.faq?.lead?.includes(EM) || home.faq?.title?.includes(EM)) {
    homePatch.faq = {
      ...home.faq,
      title: home.faq?.title ? replaceDashes(home.faq.title) : home.faq?.title,
      lead: home.faq?.lead ? replaceDashes(home.faq.lead) : home.faq?.lead,
    }
  }
  if (home.services?.lead?.includes(EM)) {
    homePatch.services = {
      ...home.services,
      lead: replaceDashes(home.services.lead),
    }
  }
  if (Object.keys(homePatch).length) {
    await payload.updateGlobal({ slug: 'home-content', data: homePatch })
    updated += 1
    console.log('home-content updated')
  }

  console.log('updated entries:', updated)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
