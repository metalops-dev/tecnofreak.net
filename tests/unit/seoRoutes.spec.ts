import { describe, expect, it, vi } from 'vitest'

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/cache', () => ({ unstable_cache: (fn: unknown) => fn }))
vi.mock('payload', () => ({
  getPayload: async () => ({
    find: async () => ({
      docs: [
        { slug: 'home', updatedAt: '2026-01-01' },
        { slug: 'acerca', updatedAt: '2026-01-01' },
        { slug: 'example', updatedAt: '2026-01-01' },
      ],
    }),
  }),
}))
vi.mock('next-sitemap', () => ({
  getServerSideSitemap: (entries: unknown) => Response.json(entries),
}))

import { redirects } from '@tecnofreak/src/config/redirects'
import { GET as robots } from '@/app/(frontend)/robots.txt/route'
import { GET as sitemap } from '@/app/(frontend)/(sitemaps)/pages-sitemap.xml/route'
import { GET as sitemapIndex } from '@/app/(frontend)/sitemap.xml/route'

describe('SEO routes', () => {
  it('redirects the former newsletter URL to the RSS feed', async () => {
    expect(await redirects!()).toContainEqual({
      source: '/boletin-suscripcion',
      destination: '/rss.xml',
      permanent: true,
    })
  })

  it('redirects legacy category links to their current category pages', async () => {
    expect(await redirects!()).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ source: '/blog', destination: '/', permanent: true }),
        expect.objectContaining({
          source: '/category/sony/ps5',
          destination: '/categorias/ps5',
          permanent: true,
        }),
        expect.objectContaining({
          source: '/category/nintendo/switch',
          destination: '/categorias/switch',
          permanent: true,
        }),
      ]),
    )
  })
  it('allows public media and search while keeping the API disallowed', async () => {
    const text = await robots().text()
    expect(text).toContain('Disallow: /api\nAllow: /api/media/file/')
    expect(text).not.toContain('Disallow: /search')
  })
  it('lists the tags and news sitemaps in the sitemap index', async () => {
    const index = await sitemapIndex().text()
    expect(index).toContain('<loc>https://tecnofreak.net/tags-sitemap.xml</loc>')
    expect(index).toContain('<loc>https://tecnofreak.net/news-sitemap.xml</loc>')
  })
  it('includes static routes without duplicate CMS paths', async () => {
    const entries = await (await sitemap()).json()
    const paths = entries.map((entry: { loc: string }) => new URL(entry.loc).pathname)
    expect(paths).toEqual([
      '/',
      '/posts',
      '/categorias',
      '/etiquetas',
      '/productos',
      '/acerca',
      '/example',
    ])
    expect(entries[0]).not.toHaveProperty('lastmod')
  })
})
