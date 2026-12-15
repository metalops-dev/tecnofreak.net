export function seoExcerpt(value: unknown, maxLength = 160): string | undefined {
  const parts: string[] = []
  function visit(node: unknown) {
    if (!node || typeof node !== 'object') return
    const item = node as { type?: unknown; text?: unknown; children?: unknown; root?: unknown }
    if (item.type === 'text' && typeof item.text === 'string') parts.push(item.text)
    if (Array.isArray(item.children)) item.children.forEach(visit)
    if (item.root) visit(item.root)
  }
  visit(value)
  const text = parts.join(' ').replace(/\s+/g, ' ').trim()
  if (!text) return undefined
  if (text.length <= maxLength) return text
  const prefix = text.slice(0, maxLength - 1)
  const boundary = prefix.lastIndexOf(' ')
  return (boundary > maxLength / 2 ? prefix.slice(0, boundary) : prefix).trimEnd() + '…'
}
