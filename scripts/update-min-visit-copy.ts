import 'dotenv/config'

import { getPayload } from 'payload'

import { materialsTripNote, pricingTermsNote } from '../src/shared/config/pricing'
import config from '../src/payload.config'

const FAQ_ANSWER = `${pricingTermsNote} Итог по объёму работ согласуем до старта.`
const SERVICE_AREA = `Минск и Минский р-н. ${pricingTermsNote}`
const MATERIALS_FAQ =
  'Если знаете модель — можно купить сами. Иначе подскажем, что нужно. При необходимости отдельно оговаривается поездка в магазин за материалами.'

async function main() {
  const payload = await getPayload({ config })

  const faq = await payload.find({
    collection: 'faq',
    where: {
      or: [
        { question: { contains: 'выезд' } },
        { question: { contains: 'стоит' } },
      ],
    },
    limit: 10,
  })

  for (const item of faq.docs) {
    const question = String(item.question || '')
    const answer = /материал/i.test(question) ? MATERIALS_FAQ : FAQ_ANSWER
    await payload.update({
      collection: 'faq',
      id: item.id,
      data: { answer },
    })
    console.log('faq', item.id, question)
  }

  const materialsFaq = await payload.find({
    collection: 'faq',
    where: { question: { contains: 'материал' } },
    limit: 5,
  })
  for (const item of materialsFaq.docs) {
    await payload.update({
      collection: 'faq',
      id: item.id,
      data: { answer: MATERIALS_FAQ },
    })
    console.log('faq materials', item.id, item.question)
  }

  await payload.updateGlobal({
    slug: 'site-settings',
    data: { serviceArea: SERVICE_AREA },
  })
  console.log('site-settings.serviceArea updated')

  const home = await payload.findGlobal({ slug: 'home-content', depth: 0 })
  const topBar = (home as { topBar?: { promo?: string | null } }).topBar
  const hero = (
    home as {
      hero?: {
        trustItems?: Array<{ id?: string | null; text?: string | null }> | null
      }
    }
  ).hero
  const lead = (
    home as {
      lead?: {
        benefits?: Array<{
          id?: string | null
          label?: string | null
          value?: string | null
        }> | null
      }
    }
  ).lead

  const trustItems = (hero?.trustItems || []).map((item) => ({
    ...(item.id != null ? { id: item.id } : {}),
    text: item.text ?? undefined,
  }))
  if (!trustItems.some((item) => String(item.text || '').includes('50'))) {
    trustItems.unshift({ text: 'Минск — выезд от 50 руб.' })
  }

  const benefits = (lead?.benefits || []).map((item) => ({
    ...(item.id != null ? { id: item.id } : {}),
    label: item.label ?? undefined,
    value: item.value ?? undefined,
  }))
  const beforeIdx = benefits.findIndex((item) => item.label === 'До выезда')
  if (beforeIdx >= 0) {
    benefits[beforeIdx] = {
      ...benefits[beforeIdx],
      value: 'Минск от 50 руб., район — индивидуально',
    }
  }

  await payload.updateGlobal({
    slug: 'home-content',
    data: {
      topBar: {
        ...(topBar || {}),
        promo: 'Минск от 50 руб. · Минский р-н — индивидуально',
      },
      hero: {
        ...(hero || {}),
        trustItems: trustItems.map((item) => ({
          text: item.text ?? undefined,
        })),
      },
      lead: {
        ...(lead || {}),
        benefits: benefits.map((item) => ({
          label: item.label ?? undefined,
          value: item.value ?? undefined,
        })),
      },
    },
  })
  console.log('home-content promo/trust/benefits updated')

  const seo = await payload.findGlobal({ slug: 'seo-defaults', depth: 0 })
  const desc = String(
    (seo as { defaultDescription?: string | null }).defaultDescription || '',
  )
  if (!desc.includes('50 руб') || !desc.includes('магазин')) {
    const base = desc.replace(/\s+$/, '') || 'Мастер на час в Минске и Минском районе.'
    const withPricing = base.includes('50 руб') ? base : `${base} ${pricingTermsNote}`
    const next = withPricing.includes('магазин')
      ? withPricing
      : `${withPricing} ${materialsTripNote}`
    await payload.updateGlobal({
      slug: 'seo-defaults',
      data: { defaultDescription: next },
    })
    console.log('seo-defaults.defaultDescription updated')
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
