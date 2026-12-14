import { afterEach, expect, it, vi } from 'vitest'
import { randomProducts } from '@/utilities/randomProducts'

afterEach(() => vi.restoreAllMocks())

it('selects up to two distinct products without mutating the input', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0)
  const products = [1, 2, 3]
  expect(randomProducts(products)).toEqual([1, 2])
  expect(products).toEqual([1, 2, 3])
  expect(randomProducts([1])).toEqual([1])
  expect(randomProducts([])).toEqual([])
})
