export type ContactRow = {
  key: string
  label: string
  value: string
  href?: string
  external?: boolean
}

type ContactSettings = {
  phone?: string | null
  phoneHref?: string | null
  whatsapp?: string | null
  telegram?: string | null
  email?: string | null
  address?: string | null
  workHours?: string | null
  serviceArea?: string | null
}

function telegramHref(value: string): string {
  if (/^https?:\/\//i.test(value)) return value
  return `https://t.me/${value.replace(/^@/, '')}`
}

export function buildContactRows(settings: ContactSettings): ContactRow[] {
  const rows: Array<ContactRow | null> = [
    settings.phone
      ? {
          key: 'phone',
          label: 'Телефон',
          value: settings.phone,
          href: settings.phoneHref ? `tel:${settings.phoneHref}` : undefined,
        }
      : null,
    settings.whatsapp
      ? {
          key: 'whatsapp',
          label: 'WhatsApp',
          value: 'Написать',
          href: settings.whatsapp,
          external: true,
        }
      : null,
    settings.telegram
      ? {
          key: 'telegram',
          label: 'Telegram',
          value: settings.telegram,
          href: telegramHref(settings.telegram),
          external: true,
        }
      : null,
    settings.email
      ? {
          key: 'email',
          label: 'Email',
          value: settings.email,
          href: `mailto:${settings.email}`,
        }
      : null,
    settings.address
      ? {
          key: 'address',
          label: 'Адрес',
          value: settings.address,
        }
      : null,
    settings.workHours
      ? {
          key: 'workHours',
          label: 'Часы работы',
          value: settings.workHours,
        }
      : null,
    settings.serviceArea
      ? {
          key: 'serviceArea',
          label: 'Зона выезда',
          value: settings.serviceArea,
        }
      : null,
  ]

  return rows.filter((row): row is ContactRow => Boolean(row))
}
