// @vitest-environment jsdom
import React from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/image', () => ({
  default: (props: { alt: string }) => React.createElement('img', { alt: props.alt }),
}))

import { ImageMedia } from '@/components/Media/ImageMedia'

const resource = {
  id: 1,
  url: '/image.jpg',
  width: 800,
  height: 450,
  createdAt: '2026-01-01',
  updatedAt: '2026-01-01',
}

afterEach(cleanup)

describe('ImageMedia alt text', () => {
  it('prefers explicit alt over the media alternative text', () => {
    render(<ImageMedia resource={{ ...resource, alt: 'Alt del CMS' }} alt="Título de prueba" />)
    expect(screen.getByRole('img').getAttribute('alt')).toBe('Título de prueba')
  })

  it('falls back to the media alternative text', () => {
    render(<ImageMedia resource={{ ...resource, alt: 'Alt del CMS' }} />)
    expect(screen.getByRole('img').getAttribute('alt')).toBe('Alt del CMS')
  })
})
