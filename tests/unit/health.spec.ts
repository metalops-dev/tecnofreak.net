import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('node:fs/promises', () => ({ access: vi.fn().mockResolvedValue(undefined) }))
vi.mock('payload', () => ({
  getPayload: async () => ({ find: async () => ({ docs: [] }) }),
}))
vi.mock('@/utilities/getURL', () => ({ getServerSideURL: () => 'https://tecnofreak.net' }))

import { GET } from '@/app/(payload)/api/health/route'

afterEach(() => vi.unstubAllGlobals())

describe('health endpoint', () => {
  it('checks the public products page without following redirects', async () => {
    const fetch = vi.fn().mockResolvedValue(new Response('Productos de tecnología'))
    vi.stubGlobal('fetch', fetch)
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
