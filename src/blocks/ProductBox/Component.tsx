import type React from 'react'

import { Media } from '@/components/Media'
import type { Product } from '@/payload-types'
import { buildAmazonUrl } from '@/utilities/amazon'
import { cn } from '@/utilities/ui'

type Props = {
  className?: string
  product: Product | number | null
  imgClassName?: string
  inline?: boolean
}

/** Tarjeta-banner de producto afiliado. Debe recibir el producto poblado (depth ≥ 1);
 *  si la imagen llega solo como ID se muestra la losa tipográfica. */
export const ProductBoxBlock: React.FC<Props> = ({ product, inline = false }) => {
  if (!product || typeof product === 'number') return null

  // Títulos estilo Amazon traen especificaciones tras «|»: mostramos solo el nombre principal
  const [mainTitle] = product.title.split('|')
  const cardTitle = (mainTitle || product.title).trim()

  return (
    <article
      className={cn(
        '@container not-prose group my-6 break-words overflow-hidden border-t-2 border-teal bg-paper transition-colors duration-100 hover:bg-paper-2',
        inline &&
          'mx-auto max-w-64 sm:float-right sm:clear-right sm:mb-5 sm:ml-6 sm:mr-0 sm:mt-1 sm:w-56',
      )}
    >
      <div className="flex h-full flex-col @2xl:flex-row">
        <div className="flex min-h-0 min-w-0 aspect-[4/3] w-full items-center justify-center bg-white p-5 @2xl:aspect-auto @2xl:w-36 @2xl:shrink-0 @2xl:self-stretch">
          {product.image && typeof product.image === 'object' ? (
            <Media
              resource={product.image}
              className="h-full min-w-0 w-full"
              pictureClassName="h-full"
              size="(max-width: 639px) 100vw, 9rem"
              imgClassName="block h-full max-w-full min-w-0 w-full object-contain"
            />
          ) : (
            <span aria-hidden="true" className="tile-letter select-none text-[5rem]">
              {product.title.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="flex min-w-0 grow flex-col p-5">
          {product.brand && <p className="kicker text-teal">{product.brand}</p>}
          <h3
            className="font-display mt-1 line-clamp-3 text-lg font-bold leading-snug tracking-tight text-ink transition-colors duration-100 group-hover:text-teal @2xl:text-xl"
            title={product.title}
          >
            {cardTitle}
          </h3>
          {product.features && (
            <ul className="m-0 mt-3 list-none space-y-1 p-0 text-sm leading-relaxed text-fog">
              {product.features
                .split('\n')
                .filter(Boolean)
                .slice(0, 2)
                .map((f, i) => (
                  <li key={i} className="flex gap-2">
                    <span aria-hidden="true" className="text-teal">
                      ✓
                    </span>
                    {f.trim()}
                  </li>
                ))}
            </ul>
          )}
        </div>

        <div
          className={cn(
            'flex flex-wrap items-center justify-between gap-4 border-t border-rule px-5 py-4 @2xl:flex-col @2xl:items-stretch @2xl:justify-center @2xl:gap-3 @2xl:border-l @2xl:border-t-0 @2xl:p-5',
            inline && 'flex-col items-stretch gap-3',
          )}
        >
          <p className="kicker min-w-0 text-fog">Enlace afiliado</p>
          <a
            href={buildAmazonUrl(product.asin)}
            target="_blank"
            rel="sponsored nofollow noopener"
            className="inline-flex min-h-11 min-w-0 grow items-center justify-center gap-2 rounded-full bg-ink px-4 py-2 text-center text-sm font-semibold text-paper transition-colors duration-100 hover:bg-teal @2xl:grow-0"
          >
            Ver precio en Amazon
            <svg
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
            >
              <path d="M7 17 17 7M9 7h8v8" />
            </svg>
          </a>
        </div>
      </div>
    </article>
  )
}
