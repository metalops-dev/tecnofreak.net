import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { checkSite } from './check-site-health.mjs'

test('detects redirects and missing content even when other pages pass', async (t) => {
  let broken = false
  const server = createServer((request, response) => {
    if (broken && request.url === '/productos') {
      response.writeHead(301, { location: '/' }).end()
    } else if (broken && request.url === '/posts') {
      response.end('unexpected content')
    } else {
      response.end(
        'tecnofreak: consolas, software y tecnología en español Todas las noticias Categorías Etiquetas Productos de tecnología Acerca de tecnofreak {"status":"ok"}',
      )
    }
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  const url = `http://127.0.0.1:${server.address().port}`
  assert.equal(await checkSite(url), true)
  broken = true
  assert.equal(await checkSite(url), false)
})
