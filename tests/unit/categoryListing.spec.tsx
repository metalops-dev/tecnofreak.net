import { renderToStaticMarkup } from 'react-dom/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const { find } = vi.hoisted(() => ({ find: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@/components/PostRow', () => ({ PostRow: () => null }))

import Categoria from '@/app/(frontend)/categorias/[category]/page'
import Categorias from '@/app/(frontend)/categorias/page'

describe('category listings', () => {
  beforeEach(() => find.mockReset())

  it('excludes all descendants from parent-only articles', async () => {
    find.mockResolvedValueOnce({
      docs: [
        { id: 1, title: 'Parent', slug: 'parent', parent: null },
        { id: 2, title: 'Child', slug: 'child', parent: 1 },
        { id: 3, title: 'Grandchild', slug: 'grandchild', parent: 2 },
      ],
    })
    find.mockResolvedValue({ docs: [], totalDocs: 0 })
    await Categoria({
      params: Promise.resolve({ category: 'parent' }),
      searchParams: Promise.resolve({}),
    })
    expect(find).toHaveBeenLastCalledWith(
      expect.objectContaining({
        where: {
          and: [
            { _status: { equals: 'published' } },
            { categories: { in: [1] } },
            { categories: { not_in: [2, 3] } },
          ],
        },
      }),
    )
  })

  it('counts posts only once when assigned to parent and child', async () => {
    find.mockResolvedValueOnce({
      docs: [
        { id: 1, title: 'Parent', slug: 'parent', parent: null },
        { id: 2, title: 'Child', slug: 'child', parent: 1 },
      ],
    })
    find.mockResolvedValueOnce({ docs: [{ categories: [1, 2] }, { categories: [2] }] })
    const html = renderToStaticMarkup(await Categorias())
    expect(html).toContain('2 artículos')
  })
})
