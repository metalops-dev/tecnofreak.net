import { describe, expect, it } from 'vitest'
import { postSlugField } from '@/collections/Posts/slugField'

const checkbox = postSlugField.fields[0]
const slug = postSlugField.fields[1]
if (!('hooks' in checkbox) || !checkbox.hooks?.beforeChange?.[0] || !('custom' in slug)) {
  throw new Error('Post slug field is not configured')
}
const beforeChange = checkbox.hooks.beforeChange[0]
const slugify = slug.custom?.slugify as (args: { valueToSlugify: string }) => string

describe('post slug generation', () => {
  it('retains Payload unique slug validation', () => {
    expect(slug).toMatchObject({ unique: true })
  })

  it('normalizes accents, punctuation, and version numbers', () => {
    expect(slugify({ valueToSlugify: 'OnionHEN v1.0.0 beta5: actualización para PS5' })).toBe(
      'onionhen-v1-0-0-beta5-actualizacion-para-ps5',
    )
  })

  it('generates the normalized slug on creation', async () => {
    const data: { title: string; slug?: string } = { title: 'Versión 1.0: actualización' }
    await beforeChange({ operation: 'create', data, value: true } as never)
    expect(data.slug).toBe('version-1-0-actualizacion')
  })

  it('preserves an existing slug when an article is edited', async () => {
    const data = { title: 'Título actualizado', slug: 'url-historica' }
    const result = await beforeChange({
      operation: 'update',
      originalDoc: { slug: 'url-historica' },
      data,
      value: true,
    } as never)
    expect(data.slug).toBe('url-historica')
    expect(result).toBe(false)
  })

  it('does not overwrite a manually changed slug', async () => {
    const data = { title: 'Título', slug: 'slug-manual' }
    await beforeChange({
      operation: 'update',
      originalDoc: { slug: 'url-historica' },
      data,
      value: false,
    } as never)
    expect(data.slug).toBe('slug-manual')
  })
})
