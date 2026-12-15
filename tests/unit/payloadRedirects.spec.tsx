import { expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  redirects: [] as { from: string; to: { url: string } }[],
  redirect: vi.fn(),
  notFound: vi.fn(),
}))
vi.mock('next/navigation', () => ({ permanentRedirect: state.redirect, notFound: state.notFound }))
vi.mock('@/utilities/getRedirects', () => ({
  getCachedRedirects: () => async () => state.redirects,
}))
vi.mock('@/utilities/getDocument', () => ({ getCachedDocument: vi.fn() }))
import { PayloadRedirects } from '@/components/PayloadRedirects'

it('honors an explicit redirect before the homepage fallback', async () => {
  state.redirects = [{ from: '/old', to: { url: '/new' } }]
  state.redirect.mockImplementation(() => {
    throw new Error('redirect')
  })
  await expect(PayloadRedirects({ url: '/old', fallbackToHome: true })).rejects.toThrow('redirect')
  expect(state.redirect).toHaveBeenCalledWith('/new')
})

it('redirects unmatched legacy URLs to the homepage', async () => {
  state.redirects = []
  await expect(PayloadRedirects({ url: '/old', fallbackToHome: true })).rejects.toThrow('redirect')
  expect(state.redirect).toHaveBeenLastCalledWith('/')
})
