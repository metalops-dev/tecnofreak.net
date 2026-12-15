import { pathToFileURL } from 'node:url'

const checks = [
  ['/', 'tecnofreak: consolas, software y tecnología en español'],
  ['/posts', 'Todas las noticias'],
  ['/categorias', 'Categorías'],
  ['/etiquetas', 'Etiquetas'],
  ['/productos', 'Productos de tecnología'],
  ['/acerca', 'Acerca de tecnofreak'],
  ['/api/health', '"status":"ok"'],
]

export async function checkSite(baseUrl) {
  let failed = false
  for (const [path, expected] of checks) {
    try {
      const response = await fetch(new URL(path, baseUrl), {
        redirect: 'manual',
        signal: AbortSignal.timeout(15000),
      })
      if (response.status !== 200 || !(await response.text()).includes(expected)) {
        throw new Error(`status ${response.status} or expected content missing`)
      }
      console.log(`OK ${path}`)
    } catch (error) {
      failed = true
      console.error(`FAIL ${path}: ${error.message}`)
    }
  }
  return !failed
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!(await checkSite(process.argv[2] || 'https://tecnofreak.net'))) process.exitCode = 1
}
