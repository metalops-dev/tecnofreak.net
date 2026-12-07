// @vitest-environment jsdom
import React from 'react'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('next/navigation', () => ({ usePathname: () => '/article' }))
import { ShareButtons } from '@/components/ShareButtons'

const writeText = vi.fn()
const share = vi.fn()

beforeEach(() => {
  window.history.replaceState(null, '', '/article?ref=test')
  document.title = 'Título de prueba'
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
  Object.defineProperty(navigator, 'share', { configurable: true, value: share })
  writeText.mockReset().mockResolvedValue(undefined)
  share.mockReset().mockResolvedValue(undefined)
})
afterEach(cleanup)

describe('ShareButtons', () => {
  it('builds social URLs and shares the current article', async () => {
    render(<ShareButtons />)
    const url = window.location.href
    const x = new URL(screen.getByRole('link', { name: 'Compartir en X' }).getAttribute('href')!)
    expect(x.hostname).toBe('x.com')
    expect(x.searchParams.get('url')).toBe(url)
    for (const name of ['Reddit', 'LinkedIn', 'Bluesky']) {
      const link = screen.getByRole('link', { name: `Compartir en ${name}` }).getAttribute('href')!
      expect(decodeURIComponent(link)).toContain(url)
    }
    fireEvent.click(screen.getByRole('button', { name: 'Copiar enlace' }))
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(url))
    expect(await screen.findByText('Enlace copiado.')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Más opciones para compartir' }))
    await waitFor(() => expect(share).toHaveBeenCalledWith({ title: 'Título de prueba', url }))
  })

  it('reports clipboard and sharing failures, but not cancelled shares', async () => {
    writeText.mockRejectedValue(new Error('denied'))
    render(<ShareButtons />)
    fireEvent.click(screen.getByRole('button', { name: 'Copiar enlace' }))
    expect(
      await screen.findByText('No se pudo copiar el enlace. Copia la URL del navegador.'),
    ).toBeTruthy()
    share.mockRejectedValueOnce(new DOMException('cancelled', 'AbortError'))
    fireEvent.click(screen.getByRole('button', { name: 'Más opciones para compartir' }))
    await waitFor(() => expect(share).toHaveBeenCalled())
    expect(
      screen.queryByText('No se pudo abrir el menú para compartir. Copia el enlace.'),
    ).toBeNull()
    share.mockRejectedValueOnce(new Error('unavailable'))
    fireEvent.click(screen.getByRole('button', { name: 'Más opciones para compartir' }))
    expect(
      await screen.findByText('No se pudo abrir el menú para compartir. Copia el enlace.'),
    ).toBeTruthy()
  })

  it('does not offer the native share sheet when unavailable', () => {
    Object.defineProperty(navigator, 'share', { configurable: true, value: undefined })
    render(<ShareButtons />)
    expect(screen.queryByRole('button', { name: 'Más opciones para compartir' })).toBeNull()
    expect(screen.getByRole('button', { name: 'Copiar enlace' })).toBeTruthy()
  })
})
