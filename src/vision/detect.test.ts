import { describe, expect, it } from 'vitest'
import { CARD_MM, findCard } from '@/vision/detect'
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
})
