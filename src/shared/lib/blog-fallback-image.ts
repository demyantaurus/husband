const KNOWN_BLOG_IMAGES: Record<string, string> = {
  'chto-uspeet-master-za-odin-vyezd': '/images/blog/blog-odin-vyezd.jpg',
  'kak-vybrat-mastera-na-chas': '/images/blog/blog-vybor-mastera.jpg',
  'zamena-smesitelya-samomu-ili-master': '/images/blog/blog-smesitel.jpg',
  'kak-bezopasno-povesit-polku': '/images/blog/blog-polki.jpg',
  'skolko-stoit-master-na-chas-minsk': '/images/blog/blog-ceny.jpg',
}

export function blogFallbackImageSrc(slug: string): string | null {
  return KNOWN_BLOG_IMAGES[slug] || null
}
