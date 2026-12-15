import type { Metadata } from 'next/types'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'

export const metadata: Metadata = {
  title: 'Sobre tecnofreak',
  description: 'Conoce tecnofreak: tecnología en español para explorar, crear y jugar.',
  alternates: { canonical: '/acerca' },
  openGraph: mergeOpenGraph({ title: 'Sobre tecnofreak', description: 'Tecnología en español para explorar, crear y jugar.', url: '/acerca' }),
}

export default function Acerca() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 pb-16">
      <p className="kicker text-teal">Sobre el sitio</p>
      <h1 className="font-display mt-3 text-[clamp(1.9rem,4.5vw,3rem)] font-bold leading-[1.08] tracking-tight">
        Acerca de tecnofreak
      </h1>

      <div className="prose mx-auto mt-8">
        <p>
          tecnofreak es un medio independiente en español sobre tecnología para explorar, crear y
          jugar. Publicamos noticias y guías sobre software y herramientas de audio, scene de
          consolas y otros temas de tecnología.
        </p>
        <h2>Qué encontrarás aquí</h2>
        <ul>
          <li>Consolas, homebrew y emulación.</li>
          <li>Software, herramientas de audio y producción musical.</li>
          <li>Linux, informática, hardware y guías prácticas.</li>
        </ul>
        <h2>Publicidad y enlaces de afiliado</h2>
        <p>
          El sitio muestra publicidad y enlaces de afiliado. Como afiliado de Amazon, tecnofreak
          percibe una comisión por las compras cualificadas sin coste adicional para el lector.
        </p>
        <h2>Sigue las novedades</h2>
        <p>
          Si quieres seguir las novedades, suscríbete al <a href="/rss.xml">feed RSS</a>.
        </p>
      </div>
    </div>
  )
}
