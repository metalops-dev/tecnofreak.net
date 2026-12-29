import Link from 'next/link'

const items = [
  { href: '/', label: 'Inicio' },
  { href: '/posts', label: 'Artículos' },
  { href: '/categorias', label: 'Categorías' },
  { href: '/productos', label: 'Productos' },
  { href: '/acerca', label: 'Acerca' },
]

export function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-16 border-t border-rule bg-paper-2">
      <div
        data-nosnippet=""
        className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 md:flex-row md:items-baseline md:justify-between"
      >
        <div>
          <p className="font-display text-lg font-bold leading-none tracking-tight">tecnofreak</p>
          <p className="mt-1 max-w-prose text-sm text-fog">
            Tecnología para explorar, crear y jugar.
          </p>
        </div>
        <ul className="flex list-none flex-wrap gap-x-5 gap-y-1 p-0 text-sm m-0">
          {items.map(({ href, label }) => (
            <li key={href}>
              <Link
                className="inline-flex min-h-6 items-center transition-colors duration-100 hover:text-teal"
                href={href}
              >
                {label}
              </Link>
            </li>
          ))}
          <li>
            <a
              className="inline-flex min-h-6 items-center font-mono transition-colors duration-100 hover:text-teal"
              href="/rss.xml"
            >
              RSS
            </a>
          </li>
          <li>
            <Link
              className="inline-flex min-h-6 items-center font-mono transition-colors duration-100 hover:text-teal"
              href="/admin"
            >
              Panel
            </Link>
          </li>
        </ul>
      </div>
      <div data-nosnippet="" className="border-t border-rule">
        <p className="kicker mx-auto max-w-6xl px-4 py-4 text-fog sm:px-6">© {year} tecnofreak</p>
      </div>
    </footer>
  )
}
