import configPromise from '@payload-config'
import { ImageResponse } from 'next/og'
import { getPayload } from 'payload'

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayload({ config: configPromise })
  const { docs } = await payload.find({
    collection: 'posts',
    draft: false,
    where: { and: [{ slug: { equals: slug } }, { _status: { equals: 'published' } }] },
    limit: 1,
    depth: 0,
    overrideAccess: false,
  })
  const post = docs[0]
  if (!post) return new Response('Not found', { status: 404 })

  const title = post.title.length > 150 ? `${post.title.slice(0, 147)}...` : post.title
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        height: '100%',
        background: '#f9faf9',
        color: '#192832',
        padding: '64px 76px',
      }}
    >
      <div style={{ display: 'flex', fontSize: 30, fontWeight: 700, color: '#008b78' }}>
        tecnofreak
      </div>
      <div
        style={{ display: 'flex', width: 100, height: 8, background: '#008b78', marginTop: 38 }}
      />
      <div
        style={{
          display: 'flex',
          flex: 1,
          alignItems: 'center',
          fontSize: title.length > 90 ? 50 : 64,
          fontWeight: 700,
          lineHeight: 1.15,
          overflow: 'hidden',
        }}
      >
        {title}
      </div>
      <div
        style={{
          display: 'flex',
          borderTop: '2px solid #d9e0e0',
          paddingTop: 24,
          fontSize: 22,
          color: '#596d73',
        }}
      >
        Tecnología explicada sin jerga innecesaria
      </div>
    </div>,
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=0, s-maxage=3600' } },
  )
}
