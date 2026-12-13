// @vitest-environment jsdom
import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

const { find } = vi.hoisted(() => ({ find: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@/components/AdBanner', () => ({ AdBanner: () => null }))
vi.mock('@/components/PostCard', () => ({ PostCard: () => <article /> }))

import HomePage from '@/app/(frontend)/page'

afterEach(() => {
  cleanup()
  find.mockReset()
})

it.each([true, false])('renders one homepage heading when posts exist: %s', async (hasPosts) => {
  find.mockImplementation(({ collection, limit }) => {
    if (collection === 'categories' || limit === 0) return { docs: [] }
    return {
      docs: hasPosts ? [{ id: 1, title: 'Noticia', slug: 'noticia' }] : [],
      totalDocs: hasPosts ? 1 : 0,
    }
  })
  render(await HomePage())
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
})
