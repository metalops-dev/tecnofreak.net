type Relation = number | { id: number } | null | undefined

type ScoredPost = {
  id: number
  categories?: Relation[] | null
  tags?: Relation[] | null
}

const idSet = (values?: Relation[] | null) =>
  new Set(
    (values ?? []).flatMap((value) => {
      const id = typeof value === 'object' && value ? value.id : value
      return typeof id === 'number' ? [id] : []
    }),
  )

/** Category matches weigh more than tag matches so recommendations stay on topic. */
export const relatedPostScore = (
  post: ScoredPost,
  current: { categoryIDs: number[]; tagIDs: number[] },
): number => {
  const categories = idSet(post.categories)
  const tags = idSet(post.tags)
  let score = 0
  for (const id of current.categoryIDs) if (categories.has(id)) score += 2
  for (const id of current.tagIDs) if (tags.has(id)) score += 1
  return score
}

const shuffle = <T>(items: T[], random: () => number): T[] => {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

/** Picks topical posts first, then fills remaining slots with varied posts. */
export const pickRelatedPosts = <T extends ScoredPost>(
  current: { categoryIDs: number[]; tagIDs: number[] },
  candidates: T[],
  limit = 3,
  random: () => number = Math.random,
): T[] => {
  const groups = new Map<number, T[]>()
  for (const post of candidates) {
    const score = relatedPostScore(post, current)
    groups.set(score, [...(groups.get(score) ?? []), post])
  }
  return [...groups.entries()]
    .sort(([a], [b]) => b - a)
    .flatMap(([, posts]) => shuffle(posts, random))
    .slice(0, limit)
}
