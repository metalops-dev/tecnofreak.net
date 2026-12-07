// @vitest-environment jsdom
import React from 'react'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Product } from '@/payload-types'

vi.mock('@/components/Media', () => ({
  Media: ({ onError }: { onError: () => void }) =>
    React.createElement('img', { 'data-testid': 'product-image', onError }),
}))

import { ProductsExplorer } from '@/components/ProductsExplorer'

const products = [
  {
    id: 1,
    title: 'Auriculares Pulse',
    asin: 'ONE',
    brand: 'PlayStation',
    category: { id: 1, title: 'Audio' },
    description: 'Un sonido para cada partida.',
    features: 'Primera característica',
    price: '95 €',
    image: { id: 1, url: '/media/test.jpg' },
  },
  {
    id: 2,
    title: 'Juego de aventuras',
    asin: 'TWO',
    brand: 'Playstation',
    category: { id: 2, title: 'Juegos' },
    features: 'Juego para una persona\nOtra característica',
  },
  { id: 3, title: 'Pedalera', asin: 'THREE' },
] as Product[]

afterEach(cleanup)

describe('ProductsExplorer', () => {
  it('shows editorial descriptions, existing feature fallback, and safe empty data', () => {
    render(<ProductsExplorer products={products} />)
    const cards = screen.getAllByRole('article')
    expect(within(cards[0]).getByText('Un sonido para cada partida.')).toBeTruthy()
    expect(within(cards[0]).queryByText('Primera característica')).toBeNull()
    expect(within(cards[1]).getByText('Juego para una persona')).toBeTruthy()
    expect(within(cards[2]).getByText('Consultar precio')).toBeTruthy()
    expect(
      within(cards[0]).getByRole('link', { name: 'Ver en Amazon' }).getAttribute('href'),
    ).toContain('/dp/ONE?tag=')
    fireEvent.error(within(cards[0]).getByTestId('product-image'))
    expect(within(cards[0]).queryByTestId('product-image')).toBeNull()
  })

  it('filters brands case-insensitively and resets combined filters', () => {
    render(<ProductsExplorer products={products} />)
    const brand = screen.getByRole('combobox', { name: 'Filtrar por marca' })
    expect(within(brand).getAllByRole('option')).toHaveLength(2)
    fireEvent.change(brand, { target: { value: 'playstation' } })
    expect(screen.getAllByRole('article')).toHaveLength(2)
    fireEvent.change(screen.getByRole('combobox', { name: 'Filtrar por categoría' }), {
      target: { value: '1' },
    })
    expect(screen.getAllByRole('article')).toHaveLength(1)
    fireEvent.change(screen.getByRole('searchbox', { name: 'Buscar productos' }), {
      target: { value: 'inexistente' },
    })
    expect(screen.getByText('No hemos encontrado productos')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(screen.getAllByRole('article')).toHaveLength(3)
  })
})
