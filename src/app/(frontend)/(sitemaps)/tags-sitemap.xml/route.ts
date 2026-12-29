import config from '@payload-config'
import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import { siteConfig } from '@/utilities/siteConfig'
import { isTagIndexable } from '@/utilities/tagIndexing'

export const dynamic = 'force-dynamic'

export async function GET() {
  const payload = await getPayload({ config })
  const [tags, posts] = await Promise.all([
    payload.find({
      collection: 'tags',
      depth: 0,
      pagination: false,
      limit: 0,
      overrideAccess: false,
      select: { slug: true },
    }),
    payload.find({
      collection: 'posts',
      depth: 0,
      pagination: false,
      limit: 0,
      draft: false,
      overrideAccess: false,
      where: { _status: { equals: 'published' } },
      select: { tags: true },
    }),
  ])
  const counts = new Map<number, number>()
  for (const post of posts.docs) {
    for (const tag of post.tags ?? []) {
      const id = typeof tag === 'number' ? tag : tag.id
      if (typeof id === 'number') counts.set(id, (counts.get(id) ?? 0) + 1)
    }
  }
  return getServerSideSitemap(
    tags.docs
      .filter((tag) => tag.slug && isTagIndexable(counts.get(tag.id) ?? 0))
      .map((tag) => ({ loc: `${siteConfig.url}/etiquetas/${encodeURIComponent(tag.slug!)}` })),
  )
}
