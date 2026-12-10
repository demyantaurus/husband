import type { Field } from 'payload'

type ResponsiveImageOptions = {
  desktopName?: string
  mobileName?: string
  desktopLabel?: string
  mobileLabel?: string
  groupLabel?: string
}

/** Pair of uploads: desktop (web) + mobile, both optional, managed in admin. */
export const responsiveImageFields = (options: ResponsiveImageOptions = {}): Field => {
  const desktopName = options.desktopName ?? 'image'
  const mobileName = options.mobileName ?? 'imageMobile'

  return {
    type: 'group',
    name: 'images',
    label: options.groupLabel ?? 'Изображения',
    admin: {
      description: 'Отдельные кадры для десктопа и мобильного – разный кроп/композиция.',
    },
    fields: [
      {
        name: desktopName,
        type: 'upload',
        relationTo: 'media',
        label: options.desktopLabel ?? 'Desktop / web (≥768px)',
      },
      {
        name: mobileName,
        type: 'upload',
        relationTo: 'media',
        label: options.mobileLabel ?? 'Mobile (<768px)',
        admin: {
          description: 'Если пусто – на мобильном покажется desktop-версия.',
        },
      },
    ],
  }
}

/** Flat fields (not nested group) when you already have `image` and need to add mobile. */
export const imageDesktopMobileFields = (options: {
  desktopLabel?: string
  mobileLabel?: string
} = {}): Field[] => [
  {
    name: 'image',
    type: 'upload',
    relationTo: 'media',
    label: options.desktopLabel ?? 'Фото desktop / web',
    admin: {
      description: 'Основное изображение для больших экранов.',
    },
  },
  {
    name: 'imageMobile',
    type: 'upload',
    relationTo: 'media',
    label: options.mobileLabel ?? 'Фото mobile',
    admin: {
      description: 'Вертикальный/кропнутый кадр для телефонов. Если пусто – берётся desktop.',
    },
  },
]
