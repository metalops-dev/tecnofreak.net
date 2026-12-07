'use client'

import { Check, Link, Share2 } from 'lucide-react'
import { usePathname } from 'next/navigation'
import type React from 'react'
import { useEffect, useState } from 'react'

const networks = [
  {
    id: 'x',
    label: 'Compartir en X',
    href: (url: string, title: string) =>
      `https://x.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    icon: (
      <path d="M18.9 2H22l-6.8 7.8L23.3 22h-6.3l-4.9-6.4L6.5 22H3.4l7.3-8.3L1.5 2h6.5l4.4 5.9L18.9 2Zm-1.1 18h1.7L7.1 3.8H5.3L17.8 20Z" />
    ),
  },
  {
    id: 'facebook',
    label: 'Compartir en Facebook',
    href: (url: string) =>
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    icon: (
      <path d="M13.5 22v-8h2.7l.4-3.2h-3.1V8.7c0-.9.3-1.6 1.7-1.6h1.6V4.2c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.6H7.6V14h2.8v8h3.1Z" />
    ),
  },
  {
    id: 'whatsapp',
    label: 'Compartir por WhatsApp',
    href: (url: string, title: string) =>
      `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
    icon: (
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1-.2.2-.6.8-.8 1-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4 0-.5.1-.7l.4-.5c.1-.2.2-.3.3-.5v-.5L9.6 7.7c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.2.2 1.8 2.8 4.4 3.9 2.6 1.1 2.6.7 3 .7.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.5-.3Z" />
    ),
  },
  {
    id: 'reddit',
    label: 'Compartir en Reddit',
    href: (url: string, title: string) =>
      `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
    icon: (
      <path d="M12 0C5.373 0 0 5.373 0 12c0 3.314 1.343 6.314 3.515 8.485l-2.286 2.286C.775 23.225 1.097 24 1.738 24H12c6.627 0 12-5.373 12-12S18.627 0 12 0Zm4.388 3.199c1.104 0 1.999.895 1.999 1.999 0 1.105-.895 2-1.999 2-.946 0-1.739-.657-1.947-1.539v.002c-1.147.162-2.032 1.15-2.032 2.341v.007c1.776.067 3.4.567 4.686 1.363.473-.363 1.064-.58 1.707-.58 1.547 0 2.802 1.254 2.802 2.802 0 1.117-.655 2.081-1.601 2.531-.088 3.256-3.637 5.876-7.997 5.876-4.361 0-7.905-2.617-7.998-5.87-.954-.447-1.614-1.415-1.614-2.538 0-1.548 1.255-2.802 2.803-2.802.645 0 1.239.218 1.712.585 1.275-.79 2.881-1.291 4.64-1.365v-.01c0-1.663 1.263-3.034 2.88-3.207.188-.911.993-1.595 1.959-1.595Zm-8.085 8.376c-.784 0-1.459.78-1.506 1.797-.047 1.016.64 1.429 1.426 1.429.786 0 1.371-.369 1.418-1.385.047-1.017-.553-1.841-1.338-1.841Zm7.406 0c-.786 0-1.385.824-1.338 1.841.047 1.017.634 1.385 1.418 1.385.785 0 1.473-.413 1.426-1.429-.046-1.017-.721-1.797-1.506-1.797Zm-3.703 4.013c-.974 0-1.907.048-2.77.135-.147.015-.241.168-.183.305.483 1.154 1.622 1.964 2.953 1.964 1.33 0 2.47-.81 2.953-1.964.057-.137-.037-.29-.184-.305-.863-.087-1.795-.135-2.769-.135Z" />
    ),
  },
  {
    id: 'linkedin',
    label: 'Compartir en LinkedIn',
    href: (url: string) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    icon: (
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.32 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.1 20.45H3.54V9H7.1v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.72V1.72C24 .77 23.2 0 22.23 0Z" />
    ),
  },
  {
    id: 'bluesky',
    label: 'Compartir en Bluesky',
    href: (url: string, title: string) =>
      `https://bsky.app/intent/compose?text=${encodeURIComponent(`${title}\n${url}`)}`,
    icon: (
      <path d="M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026" />
    ),
  },
  {
    id: 'telegram',
    label: 'Compartir por Telegram',
    href: (url: string, title: string) =>
      `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    icon: (
      <path d="M21.9 4.6 19 19.3c-.2 1-.8 1.2-1.6.8l-4.5-3.3-2.2 2.1c-.2.2-.4.4-.9.4l.3-4.6L18.6 7c.4-.3-.1-.5-.6-.2L7.7 13.2l-4.4-1.4c-1-.3-1-1 .2-1.4L20.5 3.2c.8-.3 1.5.2 1.4 1.4Z" />
    ),
  },
]

export const ShareButtons: React.FC = () => {
  const pathname = usePathname()
  const [url, setUrl] = useState('')
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [canShare, setCanShare] = useState(false)

  useEffect(() => {
    setUrl(window.location.href)
    setTitle(document.title)
    setCanShare(typeof navigator.share === 'function')
    setMessage('')
  }, [pathname])

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="kicker text-fog">Compartir</span>
      <ul className="m-0 flex min-w-0 flex-wrap list-none gap-2 p-0">
        {networks.map(({ id, label, href, icon }) => (
          <li key={id}>
            <a
              href={href(url, title)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rule bg-paper text-fog transition-colors duration-100 hover:border-teal hover:text-teal"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="currentColor"
                aria-hidden="true"
              >
                {icon}
              </svg>
            </a>
          </li>
        ))}
        <li>
          <a
            href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`}
            aria-label="Compartir por email"
            title="Compartir por email"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rule bg-paper text-fog transition-colors duration-100 hover:border-teal hover:text-teal"
          >
            <svg
              viewBox="0 0 24 24"
              width="18"
              height="18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m2 7 10 6L22 7" />
            </svg>
          </a>
        </li>
        <li>
          <button
            type="button"
            aria-label="Copiar enlace"
            title="Copiar enlace"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rule bg-paper text-fog transition-colors duration-100 hover:border-teal hover:text-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(window.location.href)
                setMessage('Enlace copiado.')
              } catch {
                setMessage('No se pudo copiar el enlace. Copia la URL del navegador.')
              }
            }}
          >
            {message === 'Enlace copiado.' ? (
              <Check size={18} aria-hidden="true" />
            ) : (
              <Link size={18} aria-hidden="true" />
            )}
          </button>
        </li>
        {canShare && (
          <li>
            <button
              type="button"
              aria-label="Más opciones para compartir"
              title="Más opciones para compartir"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-rule bg-paper text-fog transition-colors duration-100 hover:border-teal hover:text-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal"
              onClick={async () => {
                setMessage('')
                try {
                  await navigator.share({ title: document.title, url: window.location.href })
                } catch (error) {
                  if (!(error instanceof DOMException && error.name === 'AbortError'))
                    setMessage('No se pudo abrir el menú para compartir. Copia el enlace.')
                }
              }}
            >
              <Share2 size={18} aria-hidden="true" />
            </button>
          </li>
        )}
      </ul>
      <p aria-live="polite" className={message ? 'basis-full text-sm text-fog' : 'sr-only'}>
        {message}
      </p>
    </div>
  )
}
