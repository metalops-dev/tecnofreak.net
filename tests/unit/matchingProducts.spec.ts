import { expect, it } from 'vitest'
import { matchingProducts } from '@/utilities/matchingProducts'

it('matches populated and numeric category IDs without unrelated filler', () => {
  const products = [
    { id: 1, category: 10 },
    { id: 2, category: { id: 10 } },
    { id: 3, category: 20 },
    { id: 4, category: null },
  ]
  expect(matchingProducts(products, [10]).map((p) => p.id)).toEqual([1, 2])
  expect(matchingProducts(products, [99])).toEqual([])
  expect(matchingProducts(products, [])).toEqual([])
})
