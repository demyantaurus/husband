import type { Field } from 'payload'

type SlugFieldOptions = {
  fieldToUse?: string
  required?: boolean
}

/** Simple slug field; editors can override manually. */
export const slugField = (options: SlugFieldOptions = {}): Field => {
  const fieldToUse = options.fieldToUse ?? 'title'
  const required = options.required ?? true

  return {
    name: 'slug',
    type: 'text',
    required,
    unique: true,
    index: true,
    label: 'Адрес в URL',
    admin: {
      position: 'sidebar',
      description: `Латиница и дефисы. Обычно формируется из поля «${fieldToUse}».`,
    },
    hooks: {
      beforeValidate: [
        ({ value, data, operation }) => {
          if (typeof value === 'string' && value.trim()) {
            return slugify(value)
          }
          if ((operation === 'create' || !value) && data?.[fieldToUse]) {
            return slugify(String(data[fieldToUse]))
          }
          return value
        },
      ],
    },
  }
}

export function slugify(input: string): string {
  const map: Record<string, string> = {
    а: 'a',
    б: 'b',
    в: 'v',
    г: 'g',
    д: 'd',
    е: 'e',
    ё: 'e',
    ж: 'zh',
    з: 'z',
    и: 'i',
    й: 'y',
    к: 'k',
    л: 'l',
    м: 'm',
    н: 'n',
    о: 'o',
    п: 'p',
    р: 'r',
    с: 's',
    т: 't',
    у: 'u',
    ф: 'f',
    х: 'h',
    ц: 'ts',
    ч: 'ch',
    ш: 'sh',
    щ: 'sch',
    ъ: '',
    ы: 'y',
    ь: '',
    э: 'e',
    ю: 'yu',
    я: 'ya',
  }

  return input
    .toLowerCase()
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
}
