import { describe, expect, it, vi } from 'vitest'

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({
  getPayload: async () => ({
    find: async ({ collection }: { collection: string }) =>
      collection === 'tags'
        ? {
            docs: [
              { id: 1, slug: 'ps5' },
              { id: 2, slug: 'sin-uso' },
            ],
          }
        : { docs: [{ tags: [1] }, { tags: [{ id: 1 }] }] },
  }),
}))
vi.mock('next-sitemap', () => ({
  getServerSideSitemap: (entries: unknown) => Response.json(entries),
}))

import { GET as tagsSitemap } from '@/app/(frontend)/(sitemaps)/tags-sitemap.xml/route'

describe('tags sitemap', () => {
  it('includes only tags used by published posts', async () => {
    const entries = await (await tagsSitemap()).json()
    expect(entries).toEqual([{ loc: 'https://tecnofreak.net/etiquetas/ps5' }])
  })
})
