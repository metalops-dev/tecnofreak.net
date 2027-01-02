import configPromise from '@payload-config'
import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { getPayload, type Where } from 'payload'
import { cachedQuery } from '@/utilities/dataCache'
import { cache } from 'react'
import { ProductBoxBlock } from '@/blocks/ProductBox/Component'
import { AdBanner } from '@/components/AdBanner'
import { CommentsSection } from '@/components/Comments'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { Media } from '@/components/Media'
import { NewsletterBanner } from '@/components/NewsletterBanner'
import { PayloadRedirects } from '@/components/PayloadRedirects'
import { PostCard } from '@/components/PostCard'
import RichText from '@/components/RichText'
import { ShareButtons } from '@/components/ShareButtons'

import type { Category, Post, Product, Tag } from '@/payload-types'
import { articleAdPosition } from '@/utilities/articleAdPosition'
import { formatDate } from '@/utilities/formatDate'
import { generateMeta, generatePostMeta } from '@/utilities/generateMeta'
import { canonicalURL, publisher, siteConfig } from '@/utilities/siteConfig'
import { seoExcerpt } from '@/utilities/seoExcerpt'
import { pickRelatedPosts } from '@/utilities/relatedPosts'
import { randomProducts } from '@/utilities/randomProducts'
import { seededRandom } from '@/utilities/seededRandom'

const getRelatedCandidates = cachedQuery(
  async (slug: string, categoryIDs: number[], tagIDs: number[]): Promise<Post[]> => {
    const payload = await getPayload({ config: configPromise })
    const sameTopics: Where[] = [
      ...(categoryIDs.length ? [{ categories: { in: categoryIDs } }] : []),
      ...(tagIDs.length ? [{ tags: { in: tagIDs } }] : []),
    ]
    const result = await payload.find({
      collection: 'posts',
      draft: false,
      depth: 1,
      limit: 60,
      overrideAccess: false,
      sort: '-publishedAt',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { slug: { not_equals: slug } },
          { heroImage: { exists: true } },
          ...(sameTopics.length ? [{ or: sameTopics }] : []),
        ],
      },
      select: {
        title: true,
        slug: true,
        heroImage: true,
        categories: true,
        tags: true,
        publishedAt: true,
        meta: true,
      },
    })
    return result.docs as Post[]
  },
  ['related-candidates'],
  { tags: ['posts'], revalidate: 300 },
)

const getAffiliateProducts = cachedQuery(
  async (): Promise<Product[]> => {
    const payload = await getPayload({ config: configPromise })
    const products = await payload.find({
      collection: 'products',
      depth: 1,
      limit: 50,
      overrideAccess: false,
    })
    return products.docs as Product[]
  },
  ['affiliate-products'],
  { tags: ['products'], revalidate: 300 },
)

function categoryPath(category: Category): Category[] {
  const path: Category[] = []
  let current: Category | null = category
  const seen = new Set<number>()

  while (current && !seen.has(current.id)) {
    path.unshift(current)
    seen.add(current.id)
    current = typeof current.parent === 'object' && current.parent ? current.parent : null
  }

  return path
}

function categoryGroups(categories: Category[]) {
  const groups = new Map<number, { parent: Category; children: Category[] }>()

  for (const category of categories) {
    const path = categoryPath(category)
    const parent = path[0]
    if (!parent) continue

    const group = groups.get(parent.id) ?? { parent, children: [] }
    const child = path[path.length - 1]
    if (child.id !== parent.id && !group.children.some((item) => item.id === child.id)) {
      group.children.push(child)
    }
    groups.set(parent.id, group)
  }

  return [...groups.values()]
}

export default async function PostPage({ slug }: { slug: string }) {
  const { isEnabled: draft } = await draftMode()
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const url = `/${decodedSlug}`
  const post = await queryPostBySlug({ slug: decodedSlug })

  if (!post) return <PayloadRedirects url={url} />

  const cats = Array.isArray(post.categories)
    ? post.categories.filter((category): category is Category => typeof category === 'object')
    : []
  const categoryRows = categoryGroups(cats)
  const adPosition = articleAdPosition(post.content)
  const tags = Array.isArray(post.tags)
    ? post.tags.filter((tag): tag is Tag => typeof tag === 'object')
    : []
  const hero = post.heroImage && typeof post.heroImage === 'object' ? post.heroImage : null

  const payload = await getPayload({ config: configPromise })

  let related: Post[] = []
  if (post.relatedPostsMode === 'manual') {
    related = Array.isArray(post.relatedPosts)
      ? post.relatedPosts.filter(
          (p): p is Post =>
            typeof p === 'object' && Boolean(p.heroImage && typeof p.heroImage === 'object'),
        )
      : []
  } else if (!draft) {
    const candidates = await getRelatedCandidates(
      post.slug,
      cats.map((category) => category.id),
      tags.map((tag) => tag.id),
    )
    related = pickRelatedPosts(
      { categoryIDs: cats.map((category) => category.id), tagIDs: tags.map((tag) => tag.id) },
      candidates,
      3,
      seededRandom(post.id),
    )
  }

  let affiliate: Product[] = []
  if (post.featuredProductMode === 'manual') {
    if (Array.isArray(post.affiliateProducts))
      affiliate = post.affiliateProducts.filter((p): p is Product => typeof p === 'object')
  } else {
    const products = await getAffiliateProducts()
    affiliate = randomProducts(products, 2, seededRandom(post.id + 17))
  }
  const hasInlineAffiliates =
    affiliate.length > 0 || JSON.stringify(post.content ?? {}).includes('"productBox"')
  const siteURL = siteConfig.url
  const articleURL = canonicalURL(`/${encodeURIComponent(post.slug)}`)
  const heroURL =
    post.heroImage && typeof post.heroImage === 'object' && post.heroImage.url
      ? new URL(post.heroImage.url, siteURL).toString()
      : undefined
  const authors = (post.populatedAuthors ?? []).map((author) => author.name?.trim()).filter(Boolean)
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'NewsArticle',
        '@id': articleURL,
        headline: post.title,
        description: post.meta?.description?.trim() || seoExcerpt(post.content),
        inLanguage: siteConfig.language,
        image: heroURL ? [heroURL] : undefined,
        datePublished: post.publishedAt || undefined,
        mainEntityOfPage: articleURL,
        author: authors.map((name) => ({ '@type': 'Person', name })),
        publisher,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Inicio',
            item: siteURL,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: post.title,
            item: articleURL,
          },
        ],
      },
    ],
  }

  return (
    <>
      {!draft && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
          }}
        />
      )}
      {/* Allows redirects for valid pages too */}
      <PayloadRedirects disableNotFound url={url} />

      {draft && <LivePreviewListener />}

      <article className="mx-auto max-w-3xl px-4 pt-10 sm:px-6">
        <header>
          <nav aria-label="Migas de pan" className="text-sm text-fog">
            <Link href="/" className="hover:text-teal">
              Inicio
            </Link>
            <span aria-hidden="true"> / </span>
            <span aria-current="page">{post.title}</span>
          </nav>
          <p className="kicker mt-4 text-teal">Artículo</p>
          <h1 className="font-display mt-3 text-[clamp(1.9rem,4.5vw,3rem)] font-bold leading-[1.08] tracking-tight">
            {post.title}
          </h1>
          <div className="mt-5 border-b border-rule pb-5">
            {authors.length > 0 && (
              <p className="mb-2 text-sm text-fog">Por {authors.join(', ')}</p>
            )}
            {post.publishedAt && (
              <time className="kicker mr-4 text-fog" dateTime={post.publishedAt}>
                {formatDate(post.publishedAt)}
              </time>
            )}
            {cats.length > 0 && (
              <nav aria-label="Categorías" className="mt-3 space-y-2">
                {categoryRows.map(({ parent, children }) => (
                  <div
                    key={parent.id}
                    className="kicker flex flex-wrap items-center gap-x-3 gap-y-2 border-l-2 border-teal pl-3"
                  >
                    <Link
                      href={`/categorias/${parent.slug}`}
                      className="font-semibold text-ink transition-colors duration-100 hover:text-teal"
                    >
                      {parent.title}
                    </Link>
                    {children.length > 0 && (
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-fog">
                        {children.map((child, index) => (
                          <span key={child.id} className="inline-flex items-center gap-2">
                            {index > 0 && <span aria-hidden="true">·</span>}
                            <Link
                              href={`/categorias/${child.slug}`}
                              className="transition-colors duration-100 hover:text-teal"
                            >
                              {child.title}
                            </Link>
                          </span>
                        ))}
                      </span>
                    )}
                  </div>
                ))}
              </nav>
            )}
          </div>
        </header>

        {hasInlineAffiliates && (
          <p className="kicker mt-8 text-fog">
            Como afiliado de Amazon, tecnofreak percibe una comisión por las compras cualificadas.
            Esto no afecta al precio que pagas.
          </p>
        )}

        {hero && (
          <div className="mt-8">
            <Media
              resource={hero}
              alt={hero.alt?.trim() || post.title}
              className="w-full"
              loading="eager"
              priority
              size="(max-width: 768px) 100vw, 768px"
            />
          </div>
        )}

        <RichText
          className="mt-8"
          data={
            adPosition === null
              ? post.content
              : {
                  ...post.content,
                  root: {
                    ...post.content.root,
                    children: post.content.root.children.slice(0, adPosition),
                  },
                }
          }
          enableGutter={false}
        />
        {adPosition !== null && (
          <>
            <AdBanner className="my-8" />
            <RichText
              data={{
                ...post.content,
                root: {
                  ...post.content.root,
                  children: post.content.root.children.slice(adPosition),
                },
              }}
              enableGutter={false}
            />
          </>
        )}

        {affiliate.length > 0 && (
          <section aria-label="Productos destacados" className="mt-10">
            <h2 className="kicker border-t-2 border-ink pt-3 text-fog">Productos destacados</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              {affiliate.map((p) => (
                <ProductBoxBlock key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}

        {tags.length > 0 && (
          <section aria-label="Etiquetas" className="mt-10 border-t border-rule pt-5">
            <h2 className="kicker text-fog">Etiquetas</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/etiquetas/${tag.slug}`}
                  className="kicker border border-rule px-2.5 py-1 text-teal transition-colors duration-100 hover:border-teal hover:text-ink"
                >
                  #{tag.title}
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-10 border-t border-rule pt-5">
          <ShareButtons />
        </div>

        <AdBanner className="my-8" />

        <NewsletterBanner />

        <CommentsSection postId={post.id} />
      </article>

      {related.length > 0 && (
        <section aria-label="Sigue leyendo" className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
          <h2 className="font-display border-b-2 border-teal pb-2 text-lg font-bold uppercase tracking-wide">
            Sigue leyendo
          </h2>
          <div className="mt-6 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {related.slice(0, 3).map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}

export async function generatePostMetadata(slug: string): Promise<Metadata> {
  // Decode to support slugs with special characters
  const decodedSlug = decodeURIComponent(slug)
  const post = await queryPostBySlug({ slug: decodedSlug })

  return post ? generatePostMeta(post) : generateMeta({ doc: null })
}

const queryPostBySlug = cache(async ({ slug }: { slug: string }) => {
  const { isEnabled: draft } = await draftMode()

  const payload = await getPayload({ config: configPromise })

  const result = await payload.find({
    collection: 'posts',
    draft,
    depth: 2,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      slug: {
        equals: slug,
      },
    },
  })

  return result.docs?.[0] || null
})
