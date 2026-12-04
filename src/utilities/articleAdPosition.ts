import type { Post } from '@/payload-types'

function textLength(node: unknown): number {
  if (!node || typeof node !== 'object') return 0
  const value = node as { text?: unknown; children?: unknown }
  if (typeof value.text === 'string') return value.text.trim().length
  return Array.isArray(value.children)
    ? value.children.reduce((total, child) => total + textLength(child), 0)
    : 0
}

export function articleAdPosition(content: Post['content']): number | null {
  const paragraphs = content.root.children.flatMap((node, index) => {
    const length = node.type === 'paragraph' ? textLength(node) : 0
    return length ? [{ index, length }] : []
  })
  if (
    paragraphs.length < 6 ||
    paragraphs.reduce((total, paragraph) => total + paragraph.length, 0) < 1200
  )
    return null
  return paragraphs[Math.floor(paragraphs.length / 2) - 1].index + 1
}
