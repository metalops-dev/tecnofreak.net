import { describe, expect, it, vi } from 'vitest'

const { find } = vi.hoisted(() => ({ find: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))

import { GET as newsSitemap } from '@/app/(frontend)/(sitemaps)/news-sitemap.xml/route'

describe('news sitemap', () => {
  it('lists recent articles with Google News metadata and escapes titles', async () => {
    find.mockResolvedValueOnce({
      docs: [
        {
          title: 'PS5 & scene: novedades',
          slug: 'ps5-scene',
          publishedAt: '2026-12-29T10:00:00.000Z',
        },
        { title: 'Sin fecha', slug: 'sin-fecha', publishedAt: null },
      ],
    })
    const response = await newsSitemap()
    expect(response.headers.get('Content-Type')).toBe('application/xml; charset=utf-8')
    const xml = await response.text()
    expect(xml).toContain('xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"')
    expect(xml).toContain('<loc>https://tecnofreak.net/ps5-scene</loc>')
    expect(xml).toContain('<news:name>tecnofreak</news:name>')
    expect(xml).toContain('<news:language>es</news:language>')
    expect(xml).toContain('<news:publication_date>2026-12-29T10:00:00.000Z</news:publication_date>')
    expect(xml).toContain('<news:title>PS5 &amp; scene: novedades</news:title>')
    expect(xml).not.toContain('sin-fecha')
    const where = find.mock.calls[0][0].where
    expect(where.and[1].publishedAt.greater_than_equal).toBeTruthy()
  })

  it('still returns a valid empty urlset when there are no recent articles', async () => {
    find.mockResolvedValueOnce({ docs: [] })
    const xml = await (await newsSitemap()).text()
    expect(xml).toContain('<urlset')
    expect(xml).not.toContain('<url>')
  })
})
