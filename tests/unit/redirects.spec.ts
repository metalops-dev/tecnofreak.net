import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'vitest'
import { parseRedirects, redirects } from '@tecnofreak/src/config/redirects'

describe('fixed redirects', () => {
  it('loads the configured YAML rules', async () => {
    const rules = parseRedirects(await readFile('config/redirects.yaml', 'utf8'))
    expect(await redirects!()).toEqual(expect.arrayContaining(rules))
  })

  it.each([
    '',
    'from: /a\nto: /b',
    '- from: /a',
    '- from: /a\n  to: https://example.com',
    '- from: //example.com\n  to: /b',
    '- from: /a\n  to: /a',
    '- from: /a\n  to: /b\n- from: /a\n  to: /c',
    '- from: /a\n  to: /b\n  permanent: false',
  ])('rejects invalid rules: %s', (yaml) => {
    expect(() => parseRedirects(yaml)).toThrow()
  })
})
