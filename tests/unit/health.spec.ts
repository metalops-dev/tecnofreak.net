import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { access, find } = vi.hoisted(() => ({ access: vi.fn(), find: vi.fn() }))
vi.mock('node:fs/promises', () => ({ access }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@/utilities/getURL', () => ({ getServerSideURL: () => 'https://tecnofreak.net' }))

import { GET } from '@/app/(payload)/api/health/route'

afterEach(() => vi.unstubAllGlobals())

describe('health endpoint', () => {
  beforeEach(() => {
    access.mockReset().mockResolvedValue(undefined)
    find.mockReset().mockResolvedValue({ docs: [] })
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('Productos de tecnología')))
  })

  it('checks both media and posts', async () => {
    expect((await GET()).status).toBe(200)
    expect(find).toHaveBeenCalledWith({ collection: 'media', depth: 0, limit: 1 })
    expect(find).toHaveBeenCalledWith({ collection: 'posts', depth: 0, limit: 1 })
  })

  it('returns unhealthy if the posts query fails', async () => {
    find.mockImplementation(({ collection }) =>
      collection === 'posts'
        ? Promise.reject(new Error('missing column'))
        : Promise.resolve({ docs: [] }),
    )
    expect((await GET()).status).toBe(503)
  })

  it('checks the public products page without following redirects', async () => {
    expect((await GET()).status).toBe(200)
    expect(fetch).toHaveBeenCalledWith(
      new URL('https://tecnofreak.net/productos'),
      expect.objectContaining({ redirect: 'manual', cache: 'no-store' }),
    )
  })

  it.each([
    new Response(null, { status: 301, headers: { location: '/' } }),
    new Response('homepage'),
    new Response(null, { status: 500 }),
  ])('returns unhealthy when products returns an unexpected response', async (response) => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response))
    expect((await GET()).status).toBe(503)
  })

  it('returns unhealthy when the public page cannot be reached', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network error')))
    expect((await GET()).status).toBe(503)
  })
})
