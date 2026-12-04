import { describe, expect, it } from 'vitest'
import { generateMeta } from '@/utilities/generateMeta'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import type { Media, Post } from '@/payload-types'

const media = (url: string, og?: string) => ({ url, sizes: { og: { url: og } } }) as Media

describe('social metadata', () => {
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
})
