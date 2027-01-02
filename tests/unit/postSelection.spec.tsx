// @vitest-environment jsdom
import React from 'react'
import { render, screen, cleanup } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  post: {
    id: 1,
    title: 'Article',
    slug: 'article',
    content: { root: { children: [] } },
    categories: [],
    tags: [],
    relatedPosts: [] as { id: number; title: string; heroImage?: object }[],
    affiliateProducts: [] as { id: number; title: string }[],
    relatedPostsMode: 'random',
    featuredProductMode: 'random',
  },
  find: vi.fn(),
}))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/headers', () => ({ draftMode: async () => ({ isEnabled: false }) }))
vi.mock('payload', () => ({ getPayload: async () => ({ find: state.find }) }))
vi.mock('@/components/PayloadRedirects', () => ({ PayloadRedirects: () => null }))
vi.mock('@/components/RichText', () => ({ default: () => null }))
vi.mock('@/components/Comments', () => ({ CommentsSection: () => null }))
vi.mock('@/components/AdBanner', () => ({ AdBanner: () => null }))
vi.mock('@/components/NewsletterBanner', () => ({ NewsletterBanner: () => null }))
vi.mock('@/components/ShareButtons', () => ({ ShareButtons: () => null }))
vi.mock('@/components/PostCard', () => ({
  PostCard: ({ post }: { post: { title: string } }) => <div>{post.title}</div>,
}))
vi.mock('@/blocks/ProductBox/Component', () => ({
  ProductBoxBlock: ({ product }: { product: { title: string } }) => <div>{product.title}</div>,
}))
import PostPage from '@/components/PostPage'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

it('automatically selects posts and products without requiring a category', async () => {
  state.post.relatedPostsMode = 'random'
  state.post.featuredProductMode = 'random'
  state.find.mockImplementation(
    async ({ collection, limit }: { collection: string; limit: number }) => ({
      docs:
        limit === 1
          ? [state.post]
          : collection === 'posts'
            ? [{ id: 2, title: 'Automatic post', heroImage: {} }]
            : [{ id: 3, title: 'Automatic product' }],
    }),
  )
  render(await PostPage({ slug: 'article' }))
  expect(screen.getByText('Automatic post')).toBeTruthy()
  expect(screen.getByText('Automatic product')).toBeTruthy()
  expect(state.find).toHaveBeenCalledWith(
    expect.objectContaining({ collection: 'products', limit: 50 }),
  )
})

it('uses only manually selected items in manual mode', async () => {
  state.post.relatedPostsMode = 'manual'
  state.post.featuredProductMode = 'manual'
  state.post.relatedPosts = [{ id: 4, title: 'Manual post', heroImage: {} }]
  state.post.affiliateProducts = [{ id: 5, title: 'Manual product' }]
  state.find.mockResolvedValue({ docs: [state.post] })
  render(await PostPage({ slug: 'article' }))
  expect(screen.getByText('Manual post')).toBeTruthy()
  expect(screen.getByText('Manual product')).toBeTruthy()
  expect(state.find).not.toHaveBeenCalledWith(expect.objectContaining({ collection: 'products' }))
})
