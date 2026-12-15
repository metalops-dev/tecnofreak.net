export const siteConfig = {
  name: 'tecnofreak',
  alternateName: 'tecnofreak.net',
  url: 'https://tecnofreak.net',
  language: 'es',
  locale: 'es_ES',
  tagline: 'Tecnología para explorar, crear y jugar.',
  description: 'Noticias y guías en español sobre consolas, homebrew, software, producción musical y tecnología.',
  homeTitle: 'Tecnología, consolas y software | tecnofreak',
  socialImage: '/tecnofreak-social.jpg',
} as const

export const canonicalURL = (path: string) => new URL(path, siteConfig.url).href

export const normalizeSeoTitle = (title: string) =>
  title.replace(/\s*\|\s*(?:tecnofreak(?:\.net)?|Payload Website Template)\s*$/i, '').trim() || siteConfig.name

export const publisher = {
  '@type': 'Organization',
  '@id': canonicalURL('/#publisher'),
  name: siteConfig.name,
  url: canonicalURL('/'),
}

export const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': canonicalURL('/#website'),
  name: siteConfig.name,
  alternateName: siteConfig.alternateName,
  url: canonicalURL('/'),
  inLanguage: siteConfig.language,
  publisher,
}
