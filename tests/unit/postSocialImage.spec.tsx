import { beforeEach, describe, expect, it, vi } from 'vitest'
import sharp from 'sharp'

const find = vi.fn()
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))

import { GET } from '@/app/(frontend)/social-image/[slug]/route'

const request = new Request('http://localhost/social-image/articulo')
const params = Promise.resolve({ slug: 'artículo' })

describe('post social image', () => {
  beforeEach(() => find.mockReset())

  it('renders a 1200x630 PNG for a published post', async () => {
    find.mockResolvedValue({ docs: [{ title: 'Un artículo sobre tecnología' }] })
    const response = await GET(request, { params })
    expect(response.status).toBe(200)
    expect(response.headers.get('content-type')).toBe('image/png')
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        overrideAccess: false,
        where: { and: [{ slug: { equals: 'artículo' } }, { _status: { equals: 'published' } }] },
      }),
    )
    const image = await sharp(Buffer.from(await response.arrayBuffer())).metadata()
    expect(image).toMatchObject({ width: 1200, height: 630, format: 'png' })
  })

  it('returns 404 for missing or inaccessible posts', async () => {
    find.mockResolvedValue({ docs: [] })
    expect((await GET(request, { params })).status).toBe(404)
  })
})
