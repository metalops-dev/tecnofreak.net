export function randomProducts<T>(
  products: T[],
  limit = 2,
  random: () => number = Math.random,
): T[] {
  const candidates = [...products]
  const selected: T[] = []
  while (selected.length < limit && candidates.length > 0) {
    const index = Math.floor(random() * candidates.length)
    selected.push(candidates.splice(index, 1)[0])
  }
  return selected
}
