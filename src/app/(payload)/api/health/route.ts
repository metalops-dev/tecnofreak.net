import { constants } from 'node:fs'
import { access } from 'node:fs/promises'
import path from 'node:path'
import config from '@payload-config'
import { getPayload } from 'payload'
import { getServerSideURL } from '@/utilities/getURL'

const payload = getPayload({ config })

export async function GET() {
  try {
    await Promise.all([
      access(path.join(process.cwd(), 'public/media'), constants.W_OK),
      access(path.join(process.cwd(), '.next/cache'), constants.W_OK),
    ])
    const cms = await payload
    await Promise.all([
      cms.find({ collection: 'media', depth: 0, limit: 1 }),
      cms.find({ collection: 'posts', depth: 0, limit: 1 }),
    ])
    const products = await fetch(new URL('/productos', getServerSideURL()), {
      redirect: 'manual',
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    })
    if (products.status !== 200 || !(await products.text()).includes('Productos de tecnología')) {
      throw new Error('Products page is unavailable')
    }

    return Response.json({ status: 'ok' })
  } catch {
    return Response.json({ status: 'unhealthy' }, { status: 503 })
  }
}
