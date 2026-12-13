import type { Metadata } from 'next'

import type { Config, Media, Page, Post } from '../payload-types'
import { getServerSideURL } from './getURL'
import { mergeOpenGraph } from './mergeOpenGraph'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  if (!image || typeof image !== 'object') return undefined
  const url = image.sizes?.og?.url || image.url
  return url ? new URL(url, getServerSideURL()).toString() : undefined
}

export const generatePostMeta = async (post: Post): Promise<Metadata> => {
  const metadata = await generateMeta({ doc: post })
  const image = new URL(`/social-image/${encodeURIComponent(post.slug)}`, getServerSideURL())
  image.searchParams.set('v', post.updatedAt)
  const socialImage = { url: image.toString(), width: 1200, height: 630, alt: post.title }

  return {
    ...metadata,
    twitter: { ...metadata.twitter, images: [socialImage] },
    openGraph: {
      ...metadata.openGraph,
      images: [socialImage],
      type: 'article',
      publishedTime: post.publishedAt || undefined,
      modifiedTime: post.updatedAt,
    },
  }
}

export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
}): Promise<Metadata> => {
  const { doc } = args

  const ogImage =
    getImageURL(doc?.meta?.image) ||
    getImageURL(doc && 'heroImage' in doc ? doc.heroImage : undefined)
  const path = doc?.slug === 'home' ? '/' : typeof doc?.slug === 'string' ? `/${doc.slug}` : '/'
  const description =
    doc?.meta?.description ||
    (typeof doc?.title === 'string'
      ? `${doc.title} en tecnofreak.net.`
      : 'Noticias, análisis y opiniones sobre tecnología en español.')

  const title = doc?.meta?.title ? doc.meta.title : doc?.title || 'tecnofreak.net'

  return {
    alternates: { canonical: path },
    description,
    openGraph: mergeOpenGraph({
      description,
      images: ogImage
        ? [
            {
              url: ogImage,
              alt: title,
            },
          ]
        : undefined,
      title,
      url: path,
    }),
    title,
    twitter: { card: 'summary_large_image', title, description },
  }
}
