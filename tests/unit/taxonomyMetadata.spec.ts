import { describe, expect, it, vi } from 'vitest'

const { find } = vi.hoisted(() => ({ find: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))

import { generateMetadata as categoryMetadata } from '@/app/(frontend)/categorias/[category]/page'
import { generateMetadata as tagMetadata } from '@/app/(frontend)/etiquetas/[tag]/page'

describe('taxonomy metadata', () => {
  it('uses the category title and preserves the noindex rule for expanded listings', async () => {
    find.mockResolvedValueOnce({ docs: [{ title: 'Inteligencia artificial' }] })
    const metadata = await categoryMetadata({
      params: Promise.resolve({ category: 'inteligencia-artificial' }),
      searchParams: Promise.resolve({ all: '1' }),
    })
    expect(metadata.title).toBe('Categoría: Inteligencia artificial')
    expect(metadata.description).toContain('Inteligencia artificial')
    expect(metadata.alternates?.canonical).toBe('/categorias/inteligencia-artificial')
    expect(metadata.robots).toEqual({ index: false, follow: true })
  })

  it('uses the tag title and falls back to the slug when it is missing', async () => {
    find.mockResolvedValueOnce({ docs: [{ title: 'PlayStation 5' }] })
    const params = Promise.resolve({ tag: 'ps5' })
    const metadata = await tagMetadata({ params })
    expect(metadata.title).toBe('Etiqueta: PlayStation 5')
    expect(metadata.description).toContain('PlayStation 5')
    expect(metadata.alternates?.canonical).toBe('/etiquetas/ps5')
    find.mockResolvedValueOnce({ docs: [] })
    expect((await tagMetadata({ params })).title).toBe('Etiqueta: ps5')
  })
})
