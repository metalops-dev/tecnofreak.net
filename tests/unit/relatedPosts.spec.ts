import { describe, expect, it } from 'vitest'
import { pickRelatedPosts, relatedPostScore } from '@/utilities/relatedPosts'

const current = { categoryIDs: [1], tagIDs: [10] }

describe('related posts', () => {
  it('scores category matches above tag matches and ignores unrelated posts', () => {
    expect(relatedPostScore({ id: 1, categories: [1] }, current)).toBe(2)
    expect(relatedPostScore({ id: 2, tags: [{ id: 10 }] }, current)).toBe(1)
    expect(relatedPostScore({ id: 3, categories: [2], tags: [11] }, current)).toBe(0)
  })

  it('picks topical posts first and fills remaining slots with other posts', () => {
    const candidates = [
      { id: 1, categories: [9] },
      { id: 2, tags: [10] },
      { id: 3, categories: [{ id: 1 }] },
      { id: 4, categories: [1], tags: [10] },
    ]
    const picked = pickRelatedPosts(current, candidates, 3, () => 0.42)
    expect(picked.map((post) => post.id)).toEqual([4, 3, 2])
  })

  it('never repeats a post and respects the limit', () => {
    const candidates = Array.from({ length: 5 }, (_, id) => ({ id }))
    const picked = pickRelatedPosts(current, candidates, 3, () => 0.5)
    expect(picked).toHaveLength(3)
    expect(new Set(picked.map((post) => post.id)).size).toBe(3)
  })
})
