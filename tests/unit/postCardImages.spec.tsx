// @vitest-environment jsdom
import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import type { Post } from '@/payload-types'

vi.mock('@/components/Media', () => ({
  Media: ({ imgClassName }: { imgClassName: string }) => (
    <span data-testid="article-image" className={imgClassName} />
  ),
}))

import { PostCard } from '@/components/PostCard'

const post = {
  title: 'Article',
  slug: 'article',
  heroImage: { id: 1, url: '/image.jpg' },
} as Post

afterEach(cleanup)

it('shows the full lead image while keeping other card crops', () => {
  const { rerender } = render(<PostCard post={post} variant="lead" />)
  expect(screen.getByTestId('article-image').className).toContain('object-contain')
  rerender(<PostCard post={post} variant="secondary" />)
  expect(screen.getByTestId('article-image').className).toContain('object-cover')
})
