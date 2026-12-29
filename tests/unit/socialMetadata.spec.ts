import { describe, expect, it } from 'vitest'
import { generateMeta, generatePostMeta } from '@/utilities/generateMeta'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import type { Media, Post } from '@/payload-types'
import { publisher, websiteSchema } from '@/utilities/siteConfig'

const media = (url: string, og?: string) => ({ url, sizes: { og: { url: og } } }) as Media

describe('social metadata', () => {
  it('uses a versioned generated image for posts on Open Graph and Twitter', async () => {
    const post = {
      title: 'Artículo',
      slug: 'artículo',
      updatedAt: '2026-01-02T12:00:00.000Z',
    } as Post
    const metadata = await generatePostMeta(post)
    const image = {
      url: expect.stringMatching(/\/social-image\/art%C3%ADculo\?v=2026-01-02T12%3A00%3A00.000Z$/),
      width: 1200,
      height: 630,
      alt: 'Artículo',
    }
    expect(metadata.openGraph).toMatchObject({ type: 'article', images: [image] })
    expect(metadata.openGraph).not.toHaveProperty('modifiedTime')
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image', images: [image] })
  })

  it('uses the branded default image without overriding page-specific titles', async () => {
    expect(mergeOpenGraph()?.title).toBeUndefined()
    expect(mergeOpenGraph()?.description).toBeUndefined()
    expect(mergeOpenGraph()?.images).toEqual([
      expect.objectContaining({
        url: expect.stringMatching(/\/tecnofreak-social\.jpg$/),
        width: 1200,
        height: 630,
      }),
    ])
    const metadata = await generateMeta({ doc: null })
    expect(metadata.openGraph?.images).toEqual(mergeOpenGraph()?.images)
  })

  it('uses editorial descriptions and omits generic descriptions for documents without one', async () => {
    const doc = {
      title: 'Artículo',
      slug: 'articulo',
      meta: { description: '  Descripción editorial.  ' },
    }
    expect(await generateMeta({ doc })).toMatchObject({ description: 'Descripción editorial.' })
    const metadata = await generateMeta({ doc: { ...doc, meta: { description: '   ' } } })
    expect(metadata.description).toBeNull()
    expect(metadata.openGraph?.description).toBeUndefined()
    expect(metadata.twitter?.description).toBeNull()
  })

  it('prefers the SEO image over the article hero', async () => {
    const doc = {
      title: 'Artículo',
      slug: 'articulo',
      meta: { image: media('/meta.jpg', '/meta-og.jpg') },
      heroImage: media('/hero.jpg'),
    } as Partial<Post>
    const metadata = await generateMeta({ doc })
    expect(metadata.openGraph?.images).toEqual([
      expect.objectContaining({ url: expect.stringMatching(/\/meta-og\.jpg$/), alt: 'Artículo' }),
    ])
  })

  it('uses the hero image when an SEO image is missing', async () => {
    const metadata = await generateMeta({
      doc: {
        title: 'Artículo',
        heroImage: media('https://cdn.example.com/hero.jpg'),
      } as Partial<Post>,
    })
    expect(metadata.openGraph?.images).toEqual([
      expect.objectContaining({ url: 'https://cdn.example.com/hero.jpg' }),
    ])
  })
  it('honors an editorial image before the generated title card', async () => {
    const post = {
      title: 'Artículo',
      slug: 'articulo',
      updatedAt: '2026-01-01',
      meta: { image: media('/meta.jpg', '/meta-og.jpg') },
    } as Post
    expect((await generatePostMeta(post)).openGraph).toMatchObject({
      images: [{ url: 'https://tecnofreak.net/meta-og.jpg', alt: 'Artículo' }],
    })
  })

  it('drops trailing title separators before appending the site suffix', async () => {
    const metadata = await generateMeta({
      doc: { title: 'IK Multimedia TONEX Board |', slug: 'tonex' },
    })
    expect(metadata.title).toBe('IK Multimedia TONEX Board')
  })

  it('publishes a publisher logo and site search action for rich results', () => {
    expect(publisher.logo).toMatchObject({
      '@type': 'ImageObject',
      url: 'https://tecnofreak.net/logo.png',
      width: 512,
      height: 512,
    })
    expect(websiteSchema.potentialAction).toMatchObject({
      '@type': 'SearchAction',
      target: { urlTemplate: 'https://tecnofreak.net/search?q={search_term_string}' },
      'query-input': 'required name=search_term_string',
    })
  })

  it('extracts a description from content when no SEO description is supplied', async () => {
    const doc: Partial<Post> = {
      title: 'Artículo | tecnofreak',
      slug: 'artículo',
      content: {
        root: {
          type: 'root',
          children: [{ type: 'text', version: 1, text: 'Una guía de software.' }],
          direction: null,
          format: '',
          indent: 0,
          version: 1,
        },
      },
    }
    expect(await generateMeta({ doc })).toMatchObject({
      title: 'Artículo',
      description: 'Una guía de software.',
      alternates: { canonical: '/art%C3%ADculo' },
    })
  })
})
