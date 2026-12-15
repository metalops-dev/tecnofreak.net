import { siteConfig } from '@/utilities/siteConfig'

export const dynamic = 'force-dynamic'

export function GET() {
  const siteURL = siteConfig.url
  const body = `User-agent: *
Disallow: /admin
Disallow: /api
Allow: /api/media/file/
Sitemap: ${siteURL}/sitemap.xml
`

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
