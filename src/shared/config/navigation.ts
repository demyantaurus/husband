export type NavLink = {
  href: string
  label: string
}

export const mainNav: NavLink[] = [
  { href: '/services', label: 'Услуги' },
  { href: '/prices', label: 'Цены' },
  { href: '/blog', label: 'Блог' },
  { href: '/about', label: 'О нас' },
  { href: '/reviews', label: 'Отзывы' },
  { href: '/contacts', label: 'Контакты' },
]

export const footerNav: NavLink[] = [
  ...mainNav,
  { href: '/offer', label: 'Публичный договор' },
  { href: '/privacy', label: 'Политика конфиденциальности' },
]
