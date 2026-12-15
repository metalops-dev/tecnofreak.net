// Exact category matches only: never fill missing recommendations from unrelated categories.
export function matchingProducts<T extends { category?: number | { id: number } | null }>(
  products: T[],
  categoryIDs: number[],
): T[] {
  const ids = new Set(categoryIDs)
  return products.filter(({ category }) => {
    const id = typeof category === 'number' ? category : category?.id
    return typeof id === 'number' && ids.has(id)
  })
}
