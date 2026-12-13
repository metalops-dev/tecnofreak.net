import type { Metadata } from 'next/types'

export const metadata: Metadata = {
  title: 'Acerca de',
  description: 'Conoce tecnofreak.net: tecnología en español para explorar, crear y jugar.',
  alternates: { canonical: '/acerca' },
}

export default function Acerca() {
  return (
    <div className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 pb-16">
      <p className="kicker text-teal">Sobre el sitio</p>
      <h1 className="font-display mt-3 text-[clamp(1.9rem,4.5vw,3rem)] font-bold leading-[1.08] tracking-tight">
        Acerca de tecnofreak.net
      </h1>

      <div className="prose mx-auto mt-8">
        <p>
          tecnofreak.net es un medio independiente en español sobre tecnología para explorar, crear
          y jugar. Publicamos noticias y guías sobre software y herramientas de audio, scene de
          consolas y otros temas de tecnología.
        </p>
        <p>
          Si quieres seguir las novedades, suscríbete al <a href="/rss.xml">feed RSS</a>.
        </p>
      </div>
    </div>
  )
}
