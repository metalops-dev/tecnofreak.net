import type { Metadata } from 'next'
import { getServerSideURL } from './getURL'

const defaultOpenGraph: Metadata['openGraph'] = {
  type: 'website',
  images: [
    {
      url: `${getServerSideURL()}/tecnofreak-social.jpg`,
      width: 1200,
      height: 630,
      alt: 'tecnofreak.net: tecnología explicada sin jerga innecesaria',
    },
  ],
  siteName: 'tecnofreak.net',
}

export const mergeOpenGraph = (og?: Metadata['openGraph']): Metadata['openGraph'] => {
  return {
    ...defaultOpenGraph,
    ...og,
    images: og?.images ? og.images : defaultOpenGraph.images,
  }
}
