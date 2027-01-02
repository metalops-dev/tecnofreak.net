import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { cachedQuery } from '@/utilities/dataCache'
import { canonicalURL, siteConfig } from '@/utilities/siteConfig'
import { seoExcerpt } from '@/utilities/seoExcerpt'

export const dynamic = 'force-dynamic'

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

const getRssPosts = cachedQuery(
  async () => {
    const payload = await getPayload({ config: configPromise })
    return payload.find({
      collection: 'posts',
      draft: false,
      depth: 0,
      limit: 50,
      overrideAccess: false,
      sort: '-publishedAt',
      where: { _status: { equals: 'published' } },
      select: { title: true, slug: true, meta: true, publishedAt: true, content: true },
    })
  },
  ['rss-posts'],
  { tags: ['posts'], revalidate: 300 },
)

export async function GET() {
  const SITE_URL = siteConfig.url
  const posts = await getRssPosts()

  const items = posts.docs
    .map((post) => {
      const url = escapeXml(canonicalURL(`/${encodeURIComponent(post.slug)}`))
      const description = post.meta?.description?.trim() || seoExcerpt(post.content) || ''
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      ${post.publishedAt ? `<pubDate>${new Date(post.publishedAt).toUTCString()}</pubDate>` : ''}
      ${description ? `<description>${escapeXml(description)}</description>` : ''}
    </item>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${siteConfig.name}</title>
    <link>${SITE_URL}</link>
    <description>${escapeXml(siteConfig.description)}</description>
    <language>es</language>
    <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  })
}
