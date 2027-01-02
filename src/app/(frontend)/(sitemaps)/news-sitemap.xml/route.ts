import config from '@payload-config'
import { getPayload } from 'payload'
import { siteConfig } from '@/utilities/siteConfig'

export const dynamic = 'force-dynamic'

const escapeXml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')

// Google News only accepts articles published in the last two days.
export async function GET() {
  const payload = await getPayload({ config })
  const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
  const posts = await payload.find({
    collection: 'posts',
    draft: false,
    depth: 0,
    limit: 1000,
    pagination: false,
    overrideAccess: false,
    sort: '-publishedAt',
    where: {
      and: [{ _status: { equals: 'published' } }, { publishedAt: { greater_than_equal: since } }],
    },
    select: { title: true, slug: true, publishedAt: true },
  })

  const urls = posts.docs
    .filter((post) => post.slug && post.publishedAt)
    .map((post) => {
      const loc = `${siteConfig.url}/${encodeURIComponent(post.slug!)}`
      return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>${escapeXml(siteConfig.name)}</news:name>
        <news:language>${siteConfig.language}</news:language>
      </news:publication>
      <news:publication_date>${post.publishedAt}</news:publication_date>
      <news:title>${escapeXml(post.title)}</news:title>
    </news:news>
  </url>`
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">${urls ? `\n${urls}\n` : ''}</urlset>
`

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}
