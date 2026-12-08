'use client'

import type React from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Media } from '@/components/Media'
import type { Product } from '@/payload-types'
import { buildAmazonUrl } from '@/utilities/amazon'

function ProductImage({ product }: { product: Product }) {
  const [failed, setFailed] = useState(false)
  return (
    <div className="h-56 bg-[#f7f3ed] p-6">
      {!failed && product.image && typeof product.image === 'object' && product.image.url ? (
        <Media
          resource={product.image}
          onError={() => setFailed(true)}
          className="h-full w-full"
          pictureClassName="h-full"
          imgClassName="h-full w-full object-contain"
          size="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      ) : (
        <div
          aria-hidden="true"
          className="flex h-full items-center justify-center font-display text-6xl text-ink/20"
        >
          {product.title.charAt(0).toUpperCase()}
        </div>
      )}
    </div>
  )
}

export const ProductsExplorer: React.FC<{ products: Product[] }> = ({ products }) => {
  const [query, setQuery] = useState('')
  const [brand, setBrand] = useState('')
  const [category, setCategory] = useState('')
  const [sort, setSort] = useState('name-asc')
  const [visible, setVisible] = useState(12)
  const loadMoreRef = useRef<HTMLButtonElement>(null)
  const brands = [
    ...new Map(
      products.flatMap((product) => {
        const name = product.brand?.trim()
        return name ? [[name.toLocaleLowerCase('es'), name] as const] : []
      }),
    ).entries(),
  ].sort((a, b) => a[1].localeCompare(b[1], 'es'))
  const categories = [
    ...new Map(
      products.flatMap((product) =>
        typeof product.category === 'object' && product.category
          ? [[String(product.category.id), product.category.title] as const]
          : [],
      ),
    ).entries(),
  ].sort((a, b) => a[1].localeCompare(b[1], 'es'))

  const filtered = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('es')
    return products
      .filter((product) => {
        const categoryId =
          typeof product.category === 'object' ? product.category?.id : product.category
        return (
          `${product.title} ${product.brand ?? ''}`.toLocaleLowerCase('es').includes(q) &&
          (!brand || product.brand?.trim().toLocaleLowerCase('es') === brand) &&
          (!category || String(categoryId) === category)
        )
      })
      .sort((a, b) => {
        if (sort === 'newest')
          return (
            (b.createdAt || '').localeCompare(a.createdAt || '') ||
            a.title.localeCompare(b.title, 'es')
          )
        return sort === 'name-desc'
          ? b.title.localeCompare(a.title, 'es')
          : a.title.localeCompare(b.title, 'es')
      })
  }, [products, query, brand, category, sort])

  useEffect(() => {
    const button = loadMoreRef.current
    if (!button || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible((count) => count + 12)
      },
      { rootMargin: '200px' },
    )
    observer.observe(button)
    return () => observer.disconnect()
  }, [visible, filtered])

  return (
    <section aria-label="Explorar productos" className="mt-10">
      <div className="flex flex-col gap-5 border-b border-rule pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Encuentra tu próximo favorito
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-fog">
            Explora la selección a tu ritmo y encuentra algo para ti.
          </p>
        </div>
        <p aria-live="polite" className="text-sm text-fog">
          {filtered.length} {filtered.length === 1 ? 'producto' : 'productos'}
        </p>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_12rem_12rem_12rem]">
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setVisible(12)
          }}
          placeholder="Buscar productos o marcas…"
          aria-label="Buscar productos"
          className="min-h-11 min-w-0 rounded-lg border border-rule bg-white px-4 text-sm text-ink placeholder:text-fog focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal sm:col-span-2 lg:col-span-1"
        />
        <select
          value={category}
          onChange={(event) => {
            setCategory(event.target.value)
            setVisible(12)
          }}
          aria-label="Filtrar por categoría"
          className="min-h-11 min-w-0 rounded-lg border border-rule bg-white px-4 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          <option value="">Todas las categorías</option>
          {categories.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <select
          value={brand}
          onChange={(event) => {
            setBrand(event.target.value)
            setVisible(12)
          }}
          aria-label="Filtrar por marca"
          className="min-h-11 min-w-0 rounded-lg border border-rule bg-white px-4 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          <option value="">Todas las marcas</option>
          {brands.map(([key, name]) => (
            <option key={key} value={key}>
              {name}
            </option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(event) => {
            setSort(event.target.value)
            setVisible(12)
          }}
          aria-label="Ordenar productos"
          className="min-h-11 min-w-0 rounded-lg border border-rule bg-white px-4 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          <option value="name-asc">Nombre: A a Z</option>
          <option value="name-desc">Nombre: Z a A</option>
          <option value="newest">Más recientes</option>
        </select>
      </div>

      {filtered.length ? (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, visible).map((product) => {
            const description =
              product.description?.trim() ||
              product.features
                ?.split('\n')
                .find((line) => line.trim())
                ?.trim()
            const productCategory =
              typeof product.category === 'object' ? product.category?.title : undefined
            return (
              <article
                key={product.id}
                className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-rule bg-white"
              >
                <ProductImage product={product} />
                <div className="flex flex-1 flex-col p-5">
                  {(productCategory || product.brand) && (
                    <p className="text-xs font-semibold text-teal">
                      {productCategory || product.brand}
                    </p>
                  )}
                  <h3 className="font-display mt-2 break-words text-lg font-bold leading-snug text-ink">
                    {product.title.split('|')[0].trim() || product.title}
                  </h3>
                  {description && (
                    <p className="mt-3 break-words text-sm leading-relaxed text-fog">
                      {description}
                    </p>
                  )}
                  <div className="mt-auto pt-6">
                    <p className="font-display text-lg font-bold text-ink">
                      {product.price?.trim() || 'Consultar precio'}
                    </p>
                    <a
                      href={buildAmazonUrl(product.asin)}
                      target="_blank"
                      rel="sponsored nofollow noopener noreferrer"
                      className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-ink px-5 text-sm font-semibold text-paper transition-colors hover:bg-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
                    >
                      Ver en Amazon <ArrowUpRight aria-hidden="true" className="ml-2 h-4 w-4" />
                    </a>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border border-rule bg-paper-2 p-8 text-center">
          <p className="font-display text-lg font-bold text-ink">No hemos encontrado productos</p>
          <p className="mt-2 text-sm text-fog">Prueba otra búsqueda o cambia los filtros.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setBrand('')
              setCategory('')
              setVisible(12)
            }}
            className="mt-4 min-h-11 text-sm font-semibold text-teal underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
          >
            Limpiar filtros
          </button>
        </div>
      )}
      {visible < filtered.length && (
        <button
          ref={loadMoreRef}
          type="button"
          onClick={() => setVisible((count) => count + 12)}
          className="mt-8 min-h-11 w-full rounded-lg border border-rule bg-white px-4 text-sm font-semibold text-ink hover:border-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
        >
          Cargar más productos
        </button>
      )}
    </section>
  )
}
