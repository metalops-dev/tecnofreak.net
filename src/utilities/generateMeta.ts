import type { Metadata } from 'next'
import type { Config, Media, Page, Post } from '../payload-types'
import { mergeOpenGraph } from './mergeOpenGraph'
import { seoExcerpt } from './seoExcerpt'
import { canonicalURL, normalizeSeoTitle, siteConfig } from './siteConfig'

const getImageURL = (image?: Media | Config['db']['defaultIDType'] | null) => {
  if (!image || typeof image !== 'object' || (image.mimeType && !image.mimeType.startsWith('image/'))) return undefined
  const url = image.sizes?.og?.url || image.url
  if (!url) return undefined
  try {
    const absolute = canonicalURL(url)
    return /^https?:\/\//.test(absolute) ? absolute : undefined
  } catch {
    return undefined
  }
}

const editorialImage = (doc: Partial<Page> | Partial<Post> | null) =>
  getImageURL(doc?.meta?.image) || getImageURL(doc && 'heroImage' in doc ? doc.heroImage : undefined)

export const generatePostMeta = async (post: Post): Promise<Metadata> => {
  const metadata = await generateMeta({ doc: post })
  const selected = editorialImage(post)
  const image = new URL(canonicalURL(`/social-image/${encodeURIComponent(post.slug)}`))
  image.searchParams.set('v', post.updatedAt)
  const socialImage = selected
    ? { url: selected, alt: post.title }
    : { url: image.toString(), width: 1200, height: 630, alt: post.title }

  return {
    ...metadata,
    twitter: { ...metadata.twitter, images: [socialImage] },
    openGraph: {
      ...metadata.openGraph,
      images: [socialImage],
      type: 'article',
      publishedTime: post.publishedAt || undefined,
    },
  }
}

export const generateMeta = async ({ doc }: {
  doc: Partial<Page> | Partial<Post> | null
}): Promise<Metadata> => {
  const image = editorialImage(doc)
  const path = doc?.slug === 'home' || !doc?.slug ? '/' : `/${encodeURIComponent(doc.slug)}`
  const description = doc?.meta?.description?.trim() ||
    (doc && 'content' in doc ? seoExcerpt(doc.content) : undefined) ||
    (doc ? undefined : siteConfig.description)
  const title = normalizeSeoTitle(doc?.meta?.title || doc?.title || siteConfig.name)

  return {
    alternates: { canonical: path },
    description: description ?? null,
    openGraph: mergeOpenGraph({
      description,
      images: image ? [{ url: image, alt: title }] : undefined,
      title,
      url: path,
    }),
    title,
    twitter: {
      card: 'summary_large_image',
      title,
      description: description ?? null,
      images: [image || canonicalURL(siteConfig.socialImage)],
    },
  }
}
