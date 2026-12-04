import { describe, expect, it } from 'vitest'
import { articleAdPosition } from '@/utilities/articleAdPosition'
import type { Post } from '@/payload-types'

const content = (paragraphs: number, length: number): Post['content'] => ({
  root: {
    type: 'root',
    direction: null,
    format: '',
    indent: 0,
    version: 1,
    children: Array.from({ length: paragraphs }, () => ({
      type: 'paragraph',
      version: 1,
      children: [{ text: 'a'.repeat(length) }],
    })),
  },
})

describe('article ad position', () => {
  it('skips short articles', () => {
    expect(articleAdPosition(content(5, 300))).toBeNull()
    expect(articleAdPosition(content(6, 100))).toBeNull()
  })
  it('places one ad after the midpoint paragraph of a long article', () => {
    expect(articleAdPosition(content(6, 200))).toBe(3)
  })
  it('counts linked or formatted text and ignores empty paragraphs', () => {
    const article = content(6, 200)
    article.root.children[0].children = [{ children: [{ text: 'a'.repeat(200) }] }]
    article.root.children.unshift({ type: 'paragraph', version: 1, children: [{ text: ' ' }] })
    expect(articleAdPosition(article)).toBe(4)
  })
})
