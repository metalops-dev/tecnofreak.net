// @vitest-environment jsdom
import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

const { find } = vi.hoisted(() => ({ find: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ find }) }))
vi.mock('@/components/AdBanner', () => ({ AdBanner: () => null }))
vi.mock('@/components/PostCard', () => ({ PostCard: () => <article /> }))

import HomePage, { metadata } from '@/app/(frontend)/page'
import { Footer } from '@/Footer/Component'
import { siteConfig, websiteSchema } from '@/utilities/siteConfig'

afterEach(() => {
  cleanup()
  find.mockReset()
})

it('keeps topic and guide links available on mobile', async () => {
  find.mockImplementation(({ collection, limit, where }) => {
    const guideSlugs = where?.and?.find((clause: { slug?: { in?: string[] } }) => clause.slug?.in)
      ?.slug?.in
    if (guideSlugs) {
      return {
        docs: [
          {
            id: 99,
            title: 'Guía vigente',
            slug: 'poops-ps5-java-1-1-exploit-bd-j-y-cargador-elf-en-ps5',
          },
        ],
      }
    }
    if (collection === 'categories' || limit === 0) return { docs: [] }
    return {
      docs: Array.from({ length: 5 }, (_, id) => ({
        id,
        title: `Noticia ${id}`,
        slug: `noticia-${id}`,
      })),
      totalDocs: 5,
    }
  })
  render(await HomePage())
  const topics = screen.getByRole('heading', { name: 'Temas' })
  expect(topics.closest('aside')?.className).not.toContain('hidden')
  expect(screen.getByRole('heading', { name: 'Guías esenciales' })).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Guía vigente' }).getAttribute('href')).toBe(
    '/poops-ps5-java-1-1-exploit-bd-j-y-cargador-elf-en-ps5',
  )
  expect(document.querySelector('a[href="/xfer-records-serum-2-novedades-review"]')).toBeNull()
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

it('exposes consistent homepage metadata and visible editorial copy', async () => {
  find.mockResolvedValue({ docs: [], totalDocs: 0 })
  render(await HomePage())
  expect(screen.getByRole('heading', { level: 1, name: /tecnofreak/ }).className).not.toContain(
    'sr-only',
  )
  expect(screen.getByText(siteConfig.description)).toBeTruthy()
  expect(metadata.title).toEqual({ absolute: siteConfig.homeTitle })
  expect(metadata.description).toBe(siteConfig.description)
  expect(metadata.alternates?.canonical).toBe('/')
  expect(metadata.openGraph).toMatchObject({
    title: siteConfig.homeTitle,
    description: siteConfig.description,
    siteName: 'tecnofreak',
  })
  expect(metadata.twitter).toMatchObject({
    title: siteConfig.homeTitle,
    description: siteConfig.description,
  })
  expect(websiteSchema.description).toBe(siteConfig.description)
})

it('excludes footer boilerplate from snippets without removing navigation', () => {
  render(<Footer />)
  expect(screen.getByRole('link', { name: 'Panel' }).closest('[data-nosnippet]')).toBeTruthy()
  expect(screen.getByRole('link', { name: 'Categorías' }).closest('[data-nosnippet]')).toBeTruthy()
  expect(screen.getByText(/© .* tecnofreak/).closest('[data-nosnippet]')).toBeTruthy()
})
