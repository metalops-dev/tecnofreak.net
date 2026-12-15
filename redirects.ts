import type { NextConfig } from 'next'

export const redirects: NextConfig['redirects'] = async () => {
  const internetExplorerRedirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header' as const,
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  }

  return [
    internetExplorerRedirect,
    { source: '/blog', destination: '/', permanent: true },
    { source: '/boletin-suscripcion', destination: '/rss.xml', permanent: true },
    { source: '/category/sony/ps5', destination: '/categorias/ps5', permanent: true },
    { source: '/category/nintendo/switch', destination: '/categorias/switch', permanent: true },
  ]
}
