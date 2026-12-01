import { describe, expect, it } from 'vitest'
import { CARD_MM, fallbackCardQuad, fallbackCardReference, findCard } from '@/vision/detect'
import { fillQuad, photograph, rectangle } from '@/vision/synthetic'

describe('finding the bank card', () => {
  it('finds the size of the card to within a millimetre', () => {
    const pixelsPerMm = 3.2
    const image = photograph({ pixelsPerMm, withCard: false })

    // A card on its own, drawn where the detector should find it.
    const corners = rectangle(
      { x: image.width * 0.75, y: image.height * 0.66 },
      CARD_MM.width * pixelsPerMm,
      CARD_MM.height * pixelsPerMm,
      -0.22,
    )
    fillQuad(image, corners, [58, 92, 158])

    const found = findCard(image, { millimetres: CARD_MM })!
    const width = Math.hypot(
      found.quad.along.x - found.quad.origin.x,
      found.quad.along.y - found.quad.origin.y,
    )
    const height = Math.hypot(
      found.quad.across.x - found.quad.origin.x,
      found.quad.across.y - found.quad.origin.y,
    )

    // The card is 85.60 by 53.98 millimetres, so in the picture it is this
    // many pixels long and this many pixels wide.
    expect(width).toBeCloseTo(CARD_MM.width * pixelsPerMm, -1)
    expect(height).toBeCloseTo(CARD_MM.height * pixelsPerMm, -1)
  })

  it('builds a centered fallback card quad and reference when no card is detected', () => {
    const image = photograph({ pixelsPerMm: 3.2, withCard: false })
    expect(findCard(image, { millimetres: CARD_MM })).toBeNull()

    const quad = fallbackCardQuad(image.width, image.height)
    const width = quad.along.x - quad.origin.x
    const height = quad.across.y - quad.origin.y
    expect(width).toBeGreaterThan(0)
    expect(height).toBeGreaterThan(0)
    expect(width / height).toBeCloseTo(CARD_MM.width / CARD_MM.height, 4)

    // Centered inside the image bounds.
    expect(quad.origin.x).toBeGreaterThan(0)
    expect(quad.origin.y).toBeGreaterThan(0)
    expect(quad.opposite.x).toBeLessThan(image.width)
    expect(quad.opposite.y).toBeLessThan(image.height)
    expect((quad.origin.x + quad.opposite.x) / 2).toBeCloseTo(image.width / 2, 4)
    expect((quad.origin.y + quad.opposite.y) / 2).toBeCloseTo(image.height / 2, 4)

    const reference = fallbackCardReference(image.width, image.height)
    expect(reference).toEqual({
      kind: 'card',
      quad,
      millimetres: CARD_MM,
      score: 0,
    })
  })
})
