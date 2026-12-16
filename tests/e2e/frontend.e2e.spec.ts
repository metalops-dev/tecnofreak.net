import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'
import sharp from 'sharp'
import config from '../../src/payload.config.js'

test.describe('Frontend', () => {
  test('can load homepage', async ({ page }) => {
    const response = await page.goto('/')
    await expect(response).not.toBeNull()
    await expect(response?.status()).toBe(200)
    await expect(page).toHaveTitle('tecnofreak | Noticias de tecnología, consolas y software')
  })

  test('redirects the former newsletter URL to RSS', async ({ request }) => {
    const response = await request.get('/boletin-suscripcion', { maxRedirects: 0 })
    expect(response.status()).toBe(308)
    expect(response.headers().location).toBe('/rss.xml')
  })

  test('preserves and safely updates the search query', async ({ page }) => {
    await page.goto('/search?q=ps5')
    const search = page.getByRole('searchbox', { name: 'Buscar noticias' })
    await expect(search).toHaveValue('ps5')
    await search.fill('audio & video')
    await expect.poll(() => new URL(page.url()).searchParams.get('q')).toBe('audio & video')
    await expect(search).toBeFocused()
    await page.reload()
    await expect(search).toHaveValue('audio & video')
  })

  test.describe('with published category posts', () => {
    const postIDs: number[] = []
    let categoryID: number | undefined

    test.beforeAll(async () => {
      const payload = await getPayload({ config })
      const slug = `e2e-frontend-${randomUUID()}`
      const category = await payload.create({
        collection: 'categories',
        data: { title: 'E2E category', slug },
      })
      categoryID = category.id
      for (let i = 0; i < 14; i++) {
        const post = await payload.create({
          collection: 'posts',
          data: {
            title: `E2E post ${i}`,
            slug: `${slug}-${i}`,
            categories: [category.id],
            content: {
              root: {
                type: 'root',
                direction: null,
                format: '',
                indent: 0,
                version: 1,
                children: [
                  {
                    type: 'paragraph',
                    direction: null,
                    format: '',
                    indent: 0,
                    version: 1,
                    children: [{ type: 'text', text: 'Test post content.', version: 1 }],
                  },
                ],
              },
            },
            _status: 'published',
          },
          draft: false,
          context: { disableRevalidate: true },
        })
        postIDs.push(post.id)
      }
    })

    test.afterAll(async () => {
      const payload = await getPayload({ config })
      if (postIDs.length) {
        await payload.delete({
          collection: 'posts',
          where: { id: { in: postIDs } },
          context: { disableRevalidate: true },
        })
      }
      if (categoryID !== undefined)
        await payload.delete({ collection: 'categories', id: categoryID })
    })

    test('links to the category index and the complete news archive', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 })
      await page.goto('/')
      await expect(page.getByRole('link', { name: 'Todas las categorías' })).toHaveAttribute(
        'href',
        '/categorias',
      )
      const news = page.getByRole('link', { name: 'Ver todas las noticias' })
      await expect(news).toHaveAttribute('href', '/posts')
      await news.click()
      await expect(page).toHaveURL(/\/posts$/)
      await expect(page.getByRole('heading', { name: 'Todas las noticias' })).toBeVisible()
    })

    test('keeps category media and labels inside their cards', async ({ page }) => {
      for (const width of [320, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 })
        await page.goto('/categorias')
        const card = page.locator('a[href^="/categorias/"]').first()
        await expect(card).toBeVisible()
        for (const [imageWidth, imageHeight] of [
          [100, 400],
          [400, 100],
          [200, 200],
        ]) {
          const bounds = await card.evaluate(
            async (link, dimensions) => {
              const frame = link.firstElementChild as HTMLElement
              frame.innerHTML = `<div class="h-full w-full"><picture class="block w-full min-w-0 max-w-full h-full"><img class="h-full w-full object-cover" width="${dimensions[0]}" height="${dimensions[1]}" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${dimensions[0]}' height='${dimensions[1]}'/%3E"></picture></div>`
              const image = frame.querySelector('img')!
              await image.decode()
              return {
                frame: frame.getBoundingClientRect().toJSON(),
                image: image.getBoundingClientRect().toJSON(),
              }
            },
            [imageWidth, imageHeight],
          )
          expect(bounds.image.height).toBeCloseTo(bounds.frame.height, 0)
          expect(bounds.image.width).toBeCloseTo(bounds.frame.width, 0)
        }
        const labels = await card
          .locator('h2, h2 + span')
          .evaluateAll((elements) =>
            elements.map((element) => element.getBoundingClientRect().toJSON()),
          )
        expect(labels).toHaveLength(2)
        expect(labels[1].top >= labels[0].bottom || labels[1].left >= labels[0].right).toBe(true)
      }
    })
  })

  test('keeps article product cards within their columns', async ({ page }) => {
    const payload = await getPayload({ config })
    const id = randomUUID()
    const product = await payload.create({
      collection: 'products',
      data: {
        title: 'Auriculares inalámbricos de prueba',
        asin: `E2E${id}`,
        price: '94,99 €',
        features: 'Sonido de alta calidad\nConexión inalámbrica',
      },
    })
    let postID: number | undefined
    let mediaID: number | undefined
    try {
      const data = await sharp({
        create: { width: 100, height: 400, channels: 3, background: '#567' },
      })
        .png()
        .toBuffer()
      const media = await payload.create({
        collection: 'media',
        data: { alt: 'Portrait product test' },
        file: { name: `e2e-${id}.png`, mimetype: 'image/png', data, size: data.length },
      })
      mediaID = media.id
      await payload.update({ collection: 'products', id: product.id, data: { image: media.id } })
      const post = await payload.create({
        collection: 'posts',
        data: {
          title: 'E2E product card',
          slug: `e2e-product-${id}`,
          featuredProductMode: 'manual',
          affiliateProducts: [product.id],
          content: {
            root: {
              type: 'root',
              direction: null,
              format: '',
              indent: 0,
              version: 1,
              children: [
                {
                  type: 'paragraph',
                  direction: null,
                  format: '',
                  indent: 0,
                  version: 1,
                  children: [{ type: 'text', text: 'Test content.', version: 1 }],
                },
                {
                  type: 'block',
                  version: 2,
                  fields: { blockType: 'productBox', product: product.id },
                },
                {
                  type: 'paragraph',
                  direction: null,
                  format: '',
                  indent: 0,
                  version: 1,
                  children: [
                    {
                      type: 'text',
                      text: 'Article text continues beside the product card. '.repeat(8),
                      version: 1,
                    },
                  ],
                },
                {
                  type: 'block',
                  version: 2,
                  fields: {
                    blockType: 'imageGallery',
                    images: [{ image: media.id, url: 'https://example.com' }],
                  },
                },
                {
                  type: 'block',
                  version: 2,
                  fields: {
                    blockType: 'imageGallery',
                    images: [{ image: media.id }, { image: media.id }],
                  },
                },
              ],
            },
          },
          _status: 'published',
        },
        draft: false,
        context: { disableRevalidate: true },
      })
      postID = post.id
      for (const width of [320, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 })
        await page.goto(`/${post.slug}`)
        const inlineCard = page.locator('.payload-richtext article').first()
        await expect(inlineCard).toBeVisible()
        const inlineLayout = await inlineCard.evaluate((element) => {
          const card = element.getBoundingClientRect()
          const image = element.querySelector('img')!
          const imageBounds = image.getBoundingClientRect()
          const range = document.createRange()
          range.selectNodeContents(element.nextElementSibling!)
          const firstLine = range.getClientRects()[0]
          return {
            float: getComputedStyle(element).float,
            cardWidth: card.width,
            imageLeft: imageBounds.left,
            imageRight: imageBounds.right,
            cardLeft: card.left,
            cardRight: card.right,
            objectFit: getComputedStyle(image).objectFit,
            firstLineTop: firstLine.top,
            firstLineRight: firstLine.right,
            cardTop: card.top,
            cardBottom: card.bottom,
          }
        })
        expect(inlineLayout.imageLeft).toBeGreaterThanOrEqual(inlineLayout.cardLeft)
        expect(inlineLayout.imageRight).toBeLessThanOrEqual(inlineLayout.cardRight)
        expect(inlineLayout.objectFit).toBe('contain')
        if (width >= 640) {
          expect(inlineLayout.float).toBe('right')
          expect(inlineLayout.cardWidth).toBeCloseTo(224, 0)
          expect(inlineLayout.firstLineTop).toBeLessThan(inlineLayout.cardBottom)
          expect(inlineLayout.firstLineRight).toBeLessThanOrEqual(inlineLayout.cardLeft)
        } else {
          expect(inlineLayout.float).toBe('none')
          expect(inlineLayout.firstLineTop).toBeGreaterThanOrEqual(inlineLayout.cardBottom)
        }
        const card = page.locator('section[aria-label="Productos destacados"] article').first()
        await expect(card).toBeVisible()
        const dimensions = await card.evaluate((element) => {
          const card = element.getBoundingClientRect()
          const title = element.querySelector('h3')!.getBoundingClientRect()
          const link = element.querySelector('a')!.getBoundingClientRect()
          return {
            left: card.left,
            right: card.right,
            titleWidth: title.width,
            linkLeft: link.left,
            linkRight: link.right,
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth,
          }
        })
        expect(dimensions.titleWidth).toBeGreaterThan(80)
        expect(dimensions.linkLeft).toBeGreaterThanOrEqual(dimensions.left)
        expect(dimensions.linkRight).toBeLessThanOrEqual(dimensions.right)
        expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth)
      }
      const galleries = page.locator('.payload-richtext .not-prose.grid')
      await expect(galleries).toHaveCount(2)
      const singleGallery = galleries.nth(0)
      await expect(singleGallery.locator('a')).toHaveAttribute('href', 'https://example.com')
      const single = await singleGallery.evaluate((gallery) => {
        const outer = gallery.getBoundingClientRect()
        const inner = gallery.firstElementChild!.getBoundingClientRect()
        return { leftGap: inner.left - outer.left, rightGap: outer.right - inner.right }
      })
      expect(single.leftGap).toBeGreaterThan(0)
      expect(Math.abs(single.leftGap - single.rightGap)).toBeLessThan(1)
      const multiple = await galleries.nth(1).evaluate((gallery) => {
        const [first, second] = [...gallery.children].map((child) => child.getBoundingClientRect())
        return {
          firstTop: first.top,
          secondTop: second.top,
          firstRight: first.right,
          secondLeft: second.left,
        }
      })
      expect(multiple.firstTop).toBe(multiple.secondTop)
      expect(multiple.secondLeft).toBeGreaterThan(multiple.firstRight)
      await page.setViewportSize({ width: 375, height: 900 })
      const mobile = await singleGallery.evaluate((gallery) => {
        const outer = gallery.getBoundingClientRect()
        const inner = gallery.firstElementChild!.getBoundingClientRect()
        return { outerWidth: outer.width, innerWidth: inner.width }
      })
      expect(Math.abs(mobile.outerWidth - mobile.innerWidth)).toBeLessThan(1)
      await page.setViewportSize({ width: 1280, height: 900 })
      const card = page.locator('section[aria-label="Productos destacados"] article').first()
      const inlineCard = page.locator('.payload-richtext article.not-prose').first()
      await expect(inlineCard).toBeVisible()
      await inlineCard.locator('img').scrollIntoViewIfNeeded()
      await expect
        .poll(() =>
          inlineCard.locator('img').evaluate((img: HTMLImageElement) => img.naturalHeight),
        )
        .toBeGreaterThan(0)
      const inspectCard = (locator: typeof card, width: number) =>
        locator.evaluate((element, width) => {
          element.style.width = `${width}px`
          const title = element.querySelector('h3')!
          const list = element.querySelector('ul')!
          const image = element.querySelector('img')!.getBoundingClientRect()
          const imageBox = element.firstElementChild!.firstElementChild!.getBoundingClientRect()
          const link = element.querySelector('a')!.getBoundingClientRect()
          const card = element.getBoundingClientRect()
          return {
            imageTop: image.top - imageBox.top,
            imageBottom: image.bottom - imageBox.bottom,
            titleTop: title.getBoundingClientRect().top - image.bottom,
            titleMargin: getComputedStyle(title).marginTop,
            titleSize: getComputedStyle(title).fontSize,
            listPadding: getComputedStyle(list).paddingLeft,
            listStyle: getComputedStyle(list).listStyleType,
            featureColor: getComputedStyle(list.querySelector('li')!).color,
            linkLeft: link.left - card.left,
            linkRight: link.right - card.left,
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth,
          }
        }, width)
      for (const width of [200, 350, 512, 672]) {
        const inline = await inspectCard(inlineCard, width)
        const featured = await inspectCard(card, width)
        expect(inline.imageTop).toBeGreaterThanOrEqual(0)
        expect(inline.imageBottom).toBeLessThanOrEqual(0)
        if (width < 672) expect(inline.titleTop).toBeGreaterThanOrEqual(0)
        expect(inline.linkLeft).toBeGreaterThanOrEqual(0)
        expect(inline.linkRight).toBeLessThanOrEqual(width)
        expect(inline.scrollWidth).toBeLessThanOrEqual(inline.clientWidth)
        expect({
          margin: inline.titleMargin,
          size: inline.titleSize,
          padding: inline.listPadding,
          list: inline.listStyle,
          color: inline.featureColor,
        }).toEqual({
          margin: featured.titleMargin,
          size: featured.titleSize,
          padding: featured.listPadding,
          list: featured.listStyle,
          color: featured.featureColor,
        })
      }
      const image = card.locator('img')
      await image.scrollIntoViewIfNeeded()
      await expect
        .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalHeight))
        .toBeGreaterThan(0)
      for (const width of [200, 240, 320, 350, 512, 600, 672]) {
        const dimensions = await card.evaluate((element, width) => {
          element.style.width = `${width}px`
          const card = element.getBoundingClientRect()
          const title = element.querySelector('h3')!.getBoundingClientRect()
          const link = element.querySelector('a')!.getBoundingClientRect()
          const image = element.querySelector('img')!.getBoundingClientRect()
          const imageBox = element.firstElementChild!.firstElementChild!.getBoundingClientRect()
          return {
            titleWidth: title.width,
            imageTop: image.top - imageBox.top,
            imageBottom: image.bottom - imageBox.bottom,
            linkLeft: link.left - card.left,
            linkRight: link.right - card.left,
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth,
          }
        }, width)
        expect(dimensions.titleWidth).toBeGreaterThanOrEqual(width < 672 ? width - 40 : 200)
        expect(dimensions.imageTop).toBeGreaterThanOrEqual(0)
        expect(dimensions.imageBottom).toBeLessThanOrEqual(0)
        expect(dimensions.linkLeft).toBeGreaterThanOrEqual(0)
        expect(dimensions.linkRight).toBeLessThanOrEqual(width)
        expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth)
      }
      const link = card.locator('a').first()
      await link.evaluate((element) => {
        element.style.transition = 'none'
      })
      const linkStyle = () =>
        link.evaluate((element) => {
          const style = getComputedStyle(element)
          return {
            color: style.color,
            background: style.backgroundColor,
            decoration: style.textDecorationLine,
          }
        })
      const normal = await linkStyle()
      await link.hover()
      const hovered = await linkStyle()
      await page.mouse.move(0, 0)
      await card.evaluate((element) => element.parentElement!.classList.add('prose'))
      expect(await linkStyle()).toEqual(normal)
      expect(normal.color).not.toBe(normal.background)
      expect(normal.decoration).toBe('none')
      await link.hover()
      expect(await linkStyle()).toEqual(hovered)
    } finally {
      if (postID !== undefined)
        await payload.delete({
          collection: 'posts',
          id: postID,
          context: { disableRevalidate: true },
        })
      await payload.delete({ collection: 'products', id: product.id })
      if (mediaID !== undefined) await payload.delete({ collection: 'media', id: mediaID })
    }
  })

  test('keeps content within narrow viewports', async ({ page }) => {
    for (const width of [320, 375, 414, 768]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/')
      await expect
        .poll(async () => page.evaluate(() => document.documentElement.scrollWidth))
        .toBeLessThanOrEqual(width)
    }
  })
})
