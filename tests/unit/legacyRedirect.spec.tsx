import { describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({ find: vi.fn(), redirect: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find: mocks.find }) }))
vi.mock('next/navigation', () => ({ permanentRedirect: mocks.redirect }))
vi.mock('@/components/PayloadRedirects', () => ({ PayloadRedirects: () => null }))
import LegacyRedirect from '@/app/(frontend)/[...legacy]/page'

describe('legacy redirects', () => {
  it('redirects an old URL to its matching published post', async () => {
    mocks.find.mockResolvedValueOnce({ docs: [{ slug: 'hello' }] })
    await LegacyRedirect({ params: Promise.resolve({ legacy: ['2018', '04', 'hello.html'] }) })
    expect(mocks.redirect).toHaveBeenCalledWith('/hello')
  })

  it('falls back to the homepage only for recognizable WordPress paths', async () => {
    mocks.find.mockResolvedValue({ docs: [] })
    const old = await LegacyRedirect({
      params: Promise.resolve({ legacy: ['2018', '04', 'missing'] }),
    })
    const html = await LegacyRedirect({ params: Promise.resolve({ legacy: ['missing.html'] }) })
    const other = await LegacyRedirect({
      params: Promise.resolve({ legacy: ['other', 'missing'] }),
    })
    expect(old.props.fallbackToHome).toBe(true)
    expect(html.props.fallbackToHome).toBe(true)
    expect(other.props.fallbackToHome).toBe(false)
  })
})
