import config from '@payload-config'
import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import { siteConfig } from '@/utilities/siteConfig'

export const dynamic = 'force-dynamic'

export async function GET() {
  const payload = await getPayload({ config })
  const [categories, posts] = await Promise.all([
    payload.find({
      collection: 'categories',
      depth: 0,
      pagination: false,
      limit: 0,
      overrideAccess: false,
      select: { slug: true, parent: true },
    }),
    payload.find({
      collection: 'posts',
      depth: 0,
      pagination: false,
      limit: 0,
      draft: false,
      overrideAccess: false,
      where: { _status: { equals: 'published' } },
      select: { categories: true },
    }),
  ])
  const byID = new Map(categories.docs.map((category) => [category.id, category]))
  const included = new Set<number>()
  for (const post of posts.docs) {
    for (const category of post.categories ?? []) {
      let id: number | undefined = typeof category === 'number' ? category : category.id
      while (id !== undefined && !included.has(id)) {
        const entry = byID.get(id)
        if (!entry) break
        included.add(id)
        id = typeof entry.parent === 'number' ? entry.parent : entry.parent?.id
      }
    }
  }
  return getServerSideSitemap(
    categories.docs
      .filter((category) => category.slug && included.has(category.id))
      .map((category) => ({
        loc: `${siteConfig.url}/categorias/${encodeURIComponent(category.slug)}`,
      })),
  )
}
