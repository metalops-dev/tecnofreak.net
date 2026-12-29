// @vitest-environment jsdom
import React from 'react'
import { render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'

const post = vi.hoisted(() => ({
  id: 1,
  title: 'Artículo de prueba',
  slug: 'articulo',
  publishedAt: '2026-01-01T12:00:00Z',
  updatedAt: '2026-02-01T12:00:00Z',
  populatedAuthors: [{ name: 'Autora' }],
  content: { root: { children: [] } },
  categories: [],
  tags: [],
  relatedPosts: [],
}))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('next/headers', () => ({ draftMode: async () => ({ isEnabled: false }) }))
vi.mock('payload', () => ({
  getPayload: async () => ({
    find: async ({ limit }: { limit: number }) => ({ docs: limit === 1 ? [post] : [] }),
  }),
}))
vi.mock('@/components/PayloadRedirects', () => ({ PayloadRedirects: () => null }))
vi.mock('@/components/RichText', () => ({ default: () => null }))
vi.mock('@/components/Comments', () => ({ CommentsSection: () => null }))
vi.mock('@/components/AdBanner', () => ({ AdBanner: () => null }))
vi.mock('@/components/NewsletterBanner', () => ({ NewsletterBanner: () => null }))
vi.mock('@/components/ShareButtons', () => ({ ShareButtons: () => null }))

import PostPage from '@/components/PostPage'

it('keeps visible authors, breadcrumbs, and structured data aligned without a technical modification date', async () => {
  const { container } = render(await PostPage({ slug: 'articulo' }))
  expect(screen.getByText('Por Autora')).toBeTruthy()
  expect(screen.getByRole('navigation', { name: 'Migas de pan' }).textContent).toContain(
    'Artículo de prueba',
  )
  const script = container.querySelector('script[type="application/ld+json"]')
  const graph = JSON.parse(script!.textContent!)['@graph']
  expect(graph[0]['@type']).toBe('NewsArticle')
  expect(graph[0].author).toEqual([{ '@type': 'Person', name: 'Autora' }])
  expect(graph[0]).not.toHaveProperty('dateModified')
  expect(graph[1].itemListElement.map((item: { name: string }) => item.name)).toEqual([
    'Inicio',
    'Artículo de prueba',
  ])
})
