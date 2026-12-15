import { beforeEach, describe, expect, it, vi } from 'vitest'

const { access, find } = vi.hoisted(() => ({ access: vi.fn(), find: vi.fn() }))
vi.mock('node:fs/promises', () => ({ access }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))

import { GET } from '@/app/(payload)/api/health/route'

describe('health endpoint', () => {
  beforeEach(() => {
    access.mockReset().mockResolvedValue(undefined)
    find.mockReset().mockResolvedValue({ docs: [] })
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
})
