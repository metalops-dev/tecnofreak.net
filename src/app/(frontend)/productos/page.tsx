import configPromise from '@payload-config'
import type { Metadata } from 'next/types'
import { getPayload } from 'payload'
import { ProductsExplorer } from '@/components/ProductsExplorer'

export const dynamic = 'force-dynamic'

export default async function Productos() {
  const payload = await getPayload({ config: configPromise })
  const products = await payload.find({
    collection: 'products',
    depth: 1,
    limit: 0,
    sort: 'title',
  })

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
      <header className="border-b-2 border-teal pb-8 sm:pb-10">
        <h1 className="font-display max-w-3xl text-[clamp(1.9rem,4.5vw,3rem)] font-bold leading-[1.08] tracking-tight text-ink">
          Productos de tecnología
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-fog sm:text-lg">
          Una selección de productos relacionados con nuestras guías y análisis.
        </p>
        <p className="mt-5 text-sm leading-relaxed text-fog">
          Como afiliado de Amazon, recibimos una comisión por las compras cualificadas sin coste
          adicional para ti. Los precios y la disponibilidad pueden cambiar.
        </p>
      </header>

      <ProductsExplorer products={products.docs} />

      <p className="mt-10 max-w-2xl text-sm leading-relaxed text-fog">
        Como afiliado de Amazon, tecnofreak.net percibe una comisión por las compras cualificadas.
        Esto no afecta al precio que pagas.
      </p>
    </div>
  )
}

export function generateMetadata(): Metadata {
  return {
    title: 'Productos destacados',
    description: 'Gadgets y herramientas recomendadas en tecnofreak.net, con enlaces de afiliado.',
    alternates: { canonical: '/productos' },
  }
}
