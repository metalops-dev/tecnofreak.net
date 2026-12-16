import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { load } from 'js-yaml'
import type { NextConfig } from 'next'

export function parseRedirects(yaml: string) {
  const rules: unknown = load(yaml)
  if (!Array.isArray(rules)) throw new Error('redirects.yaml must contain a list of redirects')

  const sources = new Set<string>()
  return rules.map((rule: unknown, index) => {
    if (
      !rule ||
      typeof rule !== 'object' ||
      Array.isArray(rule) ||
      Object.keys(rule).some((key) => key !== 'from' && key !== 'to') ||
      !('from' in rule) ||
      !('to' in rule) ||
      typeof rule.from !== 'string' ||
      typeof rule.to !== 'string' ||
      !/^\/(?:[a-zA-Z0-9._~%-]+(?:\/[a-zA-Z0-9._~%-]+)*)?$/.test(rule.from) ||
      !/^\/(?:[a-zA-Z0-9._~%-]+(?:\/[a-zA-Z0-9._~%-]+)*)?$/.test(rule.to) ||
      rule.from === rule.to ||
      sources.has(rule.from)
    ) {
      throw new Error(`Invalid or duplicate redirect at entry ${index + 1} in redirects.yaml`)
    }
    sources.add(rule.from)
    return { source: rule.from, destination: rule.to, permanent: true as const }
  })
}

export const redirects: NextConfig['redirects'] = async () => {
  const rules = parseRedirects(
    await readFile(path.join(process.cwd(), 'config/redirects.yaml'), 'utf8'),
  )
  return [
    {
      destination: '/ie-incompatible.html',
      has: [{ type: 'header', key: 'user-agent', value: '(.*Trident.*)' }],
      permanent: false,
      source: '/:path((?!ie-incompatible.html$).*)',
    },
    ...rules,
  ]
}
