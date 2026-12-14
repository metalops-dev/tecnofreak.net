export function randomProducts<T>(products: T[], limit = 2): T[] {
  const candidates = [...products]
  const selected: T[] = []
  while (selected.length < limit && candidates.length > 0) {
    const index = Math.floor(Math.random() * candidates.length)
    selected.push(candidates.splice(index, 1)[0])
  }
  return selected
}
