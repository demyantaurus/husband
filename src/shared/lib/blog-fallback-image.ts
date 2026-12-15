const KNOWN_BLOG_IMAGES: Record<string, string> = {
  'chto-uspeet-master-za-odin-vyezd': '/images/blog/blog-odin-vyezd.jpg',
  'kak-vybrat-mastera-na-chas': '/images/blog/blog-vybor-mastera.jpg',
  'zamena-smesitelya-samomu-ili-master': '/images/blog/blog-smesitel.jpg',
  'kak-bezopasno-povesit-polku': '/images/blog/blog-polki.jpg',
  'skolko-stoit-master-na-chas-minsk': '/images/blog/blog-ceny.jpg',
  'podgotovka-kvartiry-k-vizitu-mastera': '/images/blog/blog-podgotovka-vizitu.jpg',
  'podklyuchenie-stiralnoj-mashiny': '/images/blog/blog-stiralnaya.jpg',
  'kronshtejn-tv-na-stenu': '/images/blog/blog-kronshtejn-tv.jpg',
  'regulirovka-mezhkomnatnoj-dveri': '/images/blog/blog-dver.jpg',
  'zasor-rakoviny-do-mastera': '/images/blog/blog-zasor.jpg',
  'sborka-korpusnoj-mebeli-sovety': '/images/blog/blog-sborka-mebeli.jpg',
  'ustanovka-karniza-shtory': '/images/blog/blog-karniz.jpg',
  'kakie-foto-prilozhit-k-zayavke': '/images/blog/blog-foto-zayavka.jpg',
  'zamena-zamka-i-ruchki': '/images/blog/blog-zamok.jpg',
  'materialy-kupit-samim-ili-master': '/images/blog/blog-materialy.jpg',
}

export function blogFallbackImageSrc(slug: string): string | null {
  return KNOWN_BLOG_IMAGES[slug] || null
}
