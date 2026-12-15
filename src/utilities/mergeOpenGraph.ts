import type { Metadata } from 'next'
import { canonicalURL, siteConfig } from './siteConfig'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  images: [
    {
      url: canonicalURL(siteConfig.socialImage),
      width: 1200,
      height: 630,
      alt: 'tecnofreak: tecnología explicada sin jerga innecesaria',
    },
  ],
  siteName: siteConfig.name,
  locale: siteConfig.locale,
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
