import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import configPromise from '@payload-config'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next/types'
import { getPayload } from 'payload'
import { cache } from 'react'
import { PostRow } from '@/components/PostRow'
import { isTagIndexable } from '@/utilities/tagIndexing'

export const revalidate = 300

const getTagBySlug = cache(async (slug: string) => {
  const payload = await getPayload({ config: configPromise })
  const match = await payload.find({
    collection: 'tags',
    depth: 0,
    limit: 1,
    where: { slug: { equals: slug } },
  })
  return match.docs[0] ?? null
})

type Args = {
  params: Promise<{
    tag: string
  }>
}

export default async function Etiqueta({ params: paramsPromise }: Args) {
  const { tag: tagSlug } = await paramsPromise
  const payload = await getPayload({ config: configPromise })
  const tag = await getTagBySlug(decodeURIComponent(tagSlug))
  if (!tag) notFound()

  const posts = await payload.find({
    collection: 'posts',
    depth: 1,
    limit: 0,
    overrideAccess: false,
    sort: '-publishedAt',
    where: {
      and: [{ _status: { equals: 'published' } }, { tags: { equals: tag.id } }],
    },
    select: {
      title: true,
      slug: true,
      heroImage: true,
      categories: true,
      publishedAt: true,
    },
  })

  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 pb-16">
      <nav
        aria-label="Navegación de etiquetas"
        className="kicker mb-5 flex flex-wrap items-center gap-2 text-fog"
      >
        <Link href="/etiquetas" className="transition-colors duration-100 hover:text-teal">
          Etiquetas
        </Link>
        <span aria-hidden="true">›</span>
        <span className="text-ink">{tag.title}</span>
      </nav>
      <header className="border-b-2 border-teal pb-5">
        <p className="kicker text-teal">Etiqueta</p>
        <h1 className="font-display mt-2 text-[clamp(1.9rem,4.5vw,3rem)] font-bold leading-[1.08] tracking-tight">
          {tag.title}
        </h1>
        <p className="kicker mt-3 text-fog">
          {posts.totalDocs} {posts.totalDocs === 1 ? 'artículo' : 'artículos'}
        </p>
      </header>

      <ul className="m-0 mt-6 list-none border-t border-rule p-0">
        {posts.docs.map((post, i) => (
          <PostRow key={post.id} post={post} first={i === 0} />
        ))}
      </ul>

      <p className="mt-8">
        <Link href="/etiquetas" className="link-more text-sm">
          Todas las etiquetas
        </Link>
      </p>
    </div>
  )
}

export async function generateMetadata({ params: paramsPromise }: Args): Promise<Metadata> {
  const { tag: tagSlug } = await paramsPromise
  const payload = await getPayload({ config: configPromise })
  const tag = await getTagBySlug(decodeURIComponent(tagSlug))
  const title = tag?.title ?? decodeURIComponent(tagSlug)
  const path = `/etiquetas/${encodeURIComponent(tagSlug)}`
  const description = `Artículos de tecnofreak sobre ${title}.`
  let indexable = false
  if (tag) {
    const posts = await payload.find({
      collection: 'posts',
      depth: 0,
      limit: 1,
      overrideAccess: false,
      where: {
        and: [{ _status: { equals: 'published' } }, { tags: { equals: tag.id } }],
      },
    })
    indexable = isTagIndexable(posts.totalDocs)
  }
  return {
    title: `Etiqueta: ${title}`,
    description,
    openGraph: mergeOpenGraph({ title: `Etiqueta: ${title}`, description, url: path }),
    robots: indexable ? undefined : { index: false, follow: true },
    alternates: { canonical: `/etiquetas/${encodeURIComponent(tagSlug)}` },
  }
}
