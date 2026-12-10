import type { HomeContent } from '@/payload-types'
import { asMedia } from '@/shared/lib/media'

import { defaultHome } from '../api/getSettings'

type TrustItem = { text: string }
type LeadBenefit = { label: string; value: string }
type HowStep = { title: string; text: string }

type HomeTrustItems = NonNullable<NonNullable<HomeContent['hero']>['trustItems']>
type HomeLeadBenefits = NonNullable<NonNullable<HomeContent['lead']>['benefits']>
type HomeHowSteps = NonNullable<NonNullable<HomeContent['how']>['steps']>

export function mapHomeTrustItems(
  items: HomeTrustItems | null | undefined,
  fallback: TrustItem[] = defaultHome.hero.trustItems,
): TrustItem[] {
  const mapped =
    items
      ?.map((item) => {
        const text = item?.text?.trim()
        return text ? { text } : null
      })
      .filter((item): item is TrustItem => Boolean(item)) ?? []

  return mapped.length > 0 ? mapped : fallback
}

export function mapHomeLeadBenefits(
  items: HomeLeadBenefits | null | undefined,
  fallback: LeadBenefit[] = defaultHome.lead.benefits,
): LeadBenefit[] {
  const mapped =
    items
      ?.map((item) => {
        const label = item?.label?.trim()
        const value = item?.value?.trim()
        return label && value ? { label, value } : null
      })
      .filter((item): item is LeadBenefit => Boolean(item)) ?? []

  return mapped.length > 0 ? mapped : fallback
}

export function mapHomeHowSteps(
  items: HomeHowSteps | null | undefined,
  fallback: HowStep[] = defaultHome.how.steps,
): HowStep[] {
  const mapped =
    items
      ?.map((step) => {
        const title = step?.title?.trim()
        const text = step?.text?.trim()
        return title && text ? { title, text } : null
      })
      .filter((item): item is HowStep => Boolean(item)) ?? []

  return mapped.length > 0 ? mapped : fallback
}

export const mapHomeMedia = asMedia

export function pickHomeText(value: string | null | undefined, fallback: string): string {
  const trimmed = value?.trim()
  return trimmed || fallback
}
