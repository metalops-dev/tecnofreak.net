import { siteConfig } from '@/utilities/siteConfig'

export const dynamic = 'force-dynamic'

export function GET() {
  const siteURL = siteConfig.url
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${siteURL}/pages-sitemap.xml</loc></sitemap>
  <sitemap><loc>${siteURL}/posts-sitemap.xml</loc></sitemap>
  <sitemap><loc>${siteURL}/categories-sitemap.xml</loc></sitemap>
  <sitemap><loc>${siteURL}/tags-sitemap.xml</loc></sitemap>
  <sitemap><loc>${siteURL}/news-sitemap.xml</loc></sitemap>
</sitemapindex>`

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}
