// @vitest-environment jsdom
import React from 'react'
import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ProductBoxBlock } from '@/blocks/ProductBox/Component'
import type { Product } from '@/payload-types'

it('links to Amazon without displaying a stored price', () => {
  render(
    <ProductBoxBlock
      product={{ id: 1, title: 'Auriculares', asin: 'TEST', price: '95 €' } as Product}
    />,
  )
  expect(screen.queryByText('95 €')).toBeNull()
  expect(screen.getByRole('link', { name: 'Ver precio en Amazon' }).getAttribute('href')).toContain(
    '/dp/TEST?tag=',
  )
})

it('keeps the floating layout exclusive to inline cards', () => {
  const product = { id: 1, title: 'Auriculares', asin: 'TEST' } as Product
  const { container, rerender } = render(<ProductBoxBlock product={product} />)
  expect(container.querySelector('article')!.className).not.toContain('sm:float-right')
  rerender(<ProductBoxBlock product={product} inline />)
  expect(container.querySelector('article')!.className).toContain('sm:float-right')
})
