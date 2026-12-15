import { siteConfig, websiteSchema } from '@/utilities/siteConfig'
import type { Metadata } from 'next'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import configPromise from '@payload-config'
import Link from 'next/link'
import { getPayload } from 'payload'
import { AdBanner } from '@/components/AdBanner'
import { PostCard } from '@/components/PostCard'

export const dynamic = 'force-dynamic'

const SECONDARY = 3
const FEED = 9
const TOP_TAGS = 12

const ESSENTIAL_GUIDES = [
  {
    href: '/xfer-records-serum-2-novedades-review',
    title: 'Serum 2: review, novedades y guía completa',
  },
  {
    href: '/poops-ps5-java-v1-1-exploit-bd-j-para-ps5-guia',
    title: 'PS5: guía del exploit BD-J Poops-PS5-Java',
  },
  {
    href: '/ps5-linux-ssd-m2-andy-nguyen-theflow',
    title: 'PS5 con Linux: soporte para SSD M.2',
  },
  {
    href: '/swiss-v06r2041-gamecube-update',
    title: 'GameCube: actualización de Swiss',
  },
]

export const metadata: Metadata = {
  title: { absolute: siteConfig.homeTitle },
  description: siteConfig.description,
  alternates: { canonical: '/', types: { 'application/rss+xml': '/rss.xml' } },
  openGraph: mergeOpenGraph({
    title: siteConfig.homeTitle,
    description: siteConfig.description,
    url: '/',
  }),
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.homeTitle,
    description: siteConfig.description,
    images: [`${siteConfig.url}${siteConfig.socialImage}`],
  },
}

export default async function HomePage() {
  const payload = await getPayload({ config: configPromise })

  const [featuredSet, allPosts, categoriesSet] = await Promise.all([
    payload.find({
      collection: 'posts',
      draft: false,
      depth: 1,
      limit: 1 + SECONDARY + FEED,
      overrideAccess: false,
      sort: '-publishedAt',
      where: { _status: { equals: 'published' } },
      select: {
        title: true,
        slug: true,
        heroImage: true,
        meta: true,
        categories: true,
        publishedAt: true,
      },
    }),
    payload.find({
      collection: 'posts',
      draft: false,
      depth: 0,
      limit: 0,
      overrideAccess: false,
      where: { _status: { equals: 'published' } },
      select: { categories: true },
    }),
    payload.find({
      collection: 'categories',
      limit: 0,
      depth: 0,
      sort: 'title',
    }),
  ])

  const posts = featuredSet.docs
  const featured = posts[0]
  const secondary = posts.slice(1, 1 + SECONDARY)
  const feed = posts.slice(1 + SECONDARY)

  // Top themes by number of linked posts
  const counts = new Map<number, number>()
  for (const p of allPosts.docs) {
    for (const c of p.categories ?? []) {
      const id = typeof c === 'object' ? c.id : c
      if (typeof id === 'number') counts.set(id, (counts.get(id) ?? 0) + 1)
    }
  }
  const catById = new Map(categoriesSet.docs.map((c) => [c.id, c]))
  const topTags = [...catById.values()]
    .map((c) => ({ ...c, count: counts.get(c.id) ?? 0 }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title, 'es'))
    .slice(0, TOP_TAGS)

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema).replace(/</g, '\\u003c') }} />
      <section aria-labelledby="home-title" className="border-b border-rule pt-6 pb-5">
        <h1 id="home-title" className="font-display text-xl font-bold tracking-tight sm:text-2xl">
          tecnofreak: tecnología para explorar, crear y jugar
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-fog sm:text-base">
          {siteConfig.description}
        </p>
      </section>
      {/* Portada: historia destacada + secundarias compactas */}
      {featured ? (
        <section
          aria-label="Portada"
          className="grid gap-x-8 gap-y-10 py-8 md:grid-cols-[7fr_5fr] md:items-start md:py-10"
        >
          <PostCard post={featured} variant="lead" loading="eager" />
          {secondary.length > 0 && (
            <div className="grid content-start gap-5 md:border-l md:border-rule md:pl-8">
              <p className="kicker text-fog">También destacamos</p>
              {secondary.map((post) => (
                <PostCard key={post.id} post={post} variant="compact" />
              ))}
              <AdBanner className="mt-2 border-t border-rule pt-6" />
            </div>
          )}
        </section>
      ) : (
        <section className="py-16 text-center">
          <h2 className="font-display text-3xl font-bold tracking-tight">Aún no hay artículos</h2>
          <p className="mt-2 text-fog">Todavía no hay artículos publicados. Vuelve pronto.</p>
        </section>
      )}

      {/* Últimas noticias en tarjetas */}
      {feed.length > 0 && (
        <section aria-label="Últimas noticias" className="mt-6">
          <div className="grid gap-x-8 md:grid-cols-[7fr_5fr]">
            <div>
              <h2 className="font-display border-b-2 border-teal pb-2 text-lg font-bold">
                Últimas noticias
              </h2>
              <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {feed.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
              {featuredSet.totalDocs > posts.length && (
                <p className="mt-8 border-t border-rule pt-5">
                  <Link href="/posts" className="link-more text-sm">
                    Ver todas las noticias
                  </Link>
                </p>
              )}
            </div>

            <aside className="mt-10 md:mt-[52px] md:border-l md:border-rule md:pl-8">
              <h2 className="kicker border-b-2 border-teal pb-2 text-fog">Temas</h2>
              <ul className="m-0 mt-4 flex list-none flex-wrap gap-2 p-0">
                {topTags.map((tag) => (
                  <li key={tag.id}>
                    <Link
                      href={`/categorias/${tag.slug}`}
                      className="inline-flex min-h-11 items-center border border-rule bg-paper px-3 kicker transition-colors duration-100 hover:border-teal hover:text-teal"
                    >
                      {tag.title}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-3">
                <Link href="/categorias" className="link-more text-sm">
                  Todas las categorías
                </Link>
              </p>
              <section
                className="mt-8 border-t-2 border-teal pt-5"
                aria-labelledby="essential-guides"
              >
                <h2 id="essential-guides" className="kicker text-fog">
                  Guías esenciales
                </h2>
                <ul className="m-0 mt-3 list-none divide-y divide-rule border-y border-rule p-0">
                  {ESSENTIAL_GUIDES.map((guide) => (
                    <li key={guide.href}>
                      <Link
                        href={guide.href}
                        className="block py-3 text-sm font-semibold leading-snug text-ink transition-colors hover:text-teal"
                      >
                        {guide.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
              <div className="mt-8 border border-rule bg-paper-2 p-5">
                <p className="kicker text-teal">RSS</p>
                <p className="mt-2 text-sm leading-relaxed text-fog">
                  Sigue todas las novedades en tu lector favorito.
                </p>
                <a href="/rss.xml" className="link-more mt-3 inline-block text-sm">
                  Abrir el feed RSS
                </a>
              </div>
            </aside>
          </div>
        </section>
      )}

      <AdBanner />
    </div>
  )
}
