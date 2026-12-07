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
      <header className="rounded-3xl bg-[#f7f3ed] px-6 py-10 sm:px-10 sm:py-14">
        <h1 className="font-display max-w-3xl text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1.05] tracking-tight text-ink">
          Ideas para disfrutar de la tecnología
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-fog sm:text-lg">
          Una selección de productos relacionados con nuestras guías y análisis, para descubrir con
          calma lo que mejor encaja contigo.
        </p>
        <p className="mt-5 text-sm leading-relaxed text-fog">
          Enlaces de afiliado a Amazon. Los precios y la disponibilidad pueden cambiar.
        </p>
      </header>

      <ProductsExplorer products={products.docs} />

      <p className="kicker mt-10 text-fog">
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
