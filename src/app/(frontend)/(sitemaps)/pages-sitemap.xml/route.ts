import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getServerSideSitemap } from 'next-sitemap'
import { getPayload } from 'payload'
import { siteConfig } from '@/utilities/siteConfig'

const getPagesSitemap = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const SITE_URL = siteConfig.url

    const results = await payload.find({
      collection: 'pages',
      overrideAccess: false,
      draft: false,
      depth: 0,
      limit: 0,
      pagination: false,
      where: {
        _status: {
          equals: 'published',
        },
      },
      select: {
        slug: true,
        updatedAt: true,
      },
    })

    const staticPaths = ['/', '/posts', '/categorias', '/etiquetas', '/productos', '/acerca']
    const defaultSitemap = staticPaths.map((path) => ({ loc: `${SITE_URL}${path}` }))
    const sitemap = results.docs
      .filter((page) => page.slug && page.slug !== 'home' && !staticPaths.includes(`/${page.slug}`))
      .map((page) => ({ loc: `${SITE_URL}/${encodeURIComponent(page.slug!)}`, lastmod: page.updatedAt }))

    return [...defaultSitemap, ...sitemap]
  },
  ['pages-sitemap'],
  {
    tags: ['pages-sitemap'],
  },
)

export async function GET() {
  const sitemap = await getPagesSitemap()

  return getServerSideSitemap(sitemap)
}
