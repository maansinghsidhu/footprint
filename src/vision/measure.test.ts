import { describe, expect, it } from 'vitest'
import { CARD_MM, findCard } from '@/vision/detect'
import { measureBetween, measureFoot } from '@/vision/measure'
import { photograph } from '@/vision/synthetic'
import type { Point, Reference } from '@/vision/types'

/** Find the card in a photograph and make a reference out of it. */
function referenceIn(image: ReturnType<typeof photograph>): Reference {
  const found = findCard(image, { millimetres: CARD_MM })
  expect(found).not.toBeNull()
  return {
    kind: 'card',
    quad: found!.quad,
    millimetres: CARD_MM,
    score: found!.score,
  }
}

describe('finding the bank card', () => {
  it('finds the card in a photograph', () => {
    const image = photograph({ pixelsPerMm: 3.2 })
    const found = findCard(image, { millimetres: CARD_MM })
    expect(found).not.toBeNull()
    expect(found!.score).toBeGreaterThan(0.4)
  })

  it('puts the card in the right place', () => {
    const image = photograph({ pixelsPerMm: 3.2, cardAngle: -0.22 })
    const found = findCard(image, { millimetres: CARD_MM })!
    const centre = {
      x: (found.quad.origin.x + found.quad.opposite.x) / 2,
      y: (found.quad.origin.y + found.quad.opposite.y) / 2,
    }
    expect(centre.x).toBeCloseTo(image.width * 0.75, -1)
    expect(centre.y).toBeCloseTo(image.height * 0.66, -1)
  })

  it('finds nothing when there is no card', () => {
    const image = photograph({ pixelsPerMm: 3.2, withCard: false })
    expect(findCard(image, { millimetres: CARD_MM })).toBeNull()
  })
})

describe('measuring a foot in a photograph', () => {
  it('finds the length of the foot', () => {
    const image = photograph({ pixelsPerMm: 3.2 })
    const measurement = measureFoot(image, { reference: referenceIn(image) })

    expect(measurement).not.toBeNull()
    expect(Math.abs(measurement!.lengthMm - 270)).toBeLessThan(1.5)
    expect(Math.abs(measurement!.widthMm - 96)).toBeLessThan(4)
  })

  it('is still right when the card is turned and the foot is not straight', () => {
    const image = photograph({ pixelsPerMm: 3.2, cardAngle: 0.3, footAngle: 0.12 })
    const measurement = measureFoot(image, { reference: referenceIn(image) })
    expect(measurement).not.toBeNull()
    expect(Math.abs(measurement!.lengthMm - 270)).toBeLessThan(1.5)
  })

  it('is still right when the picture is noisy', () => {
    const image = photograph({ pixelsPerMm: 3.2, noise: 14 })
    const measurement = measureFoot(image, { reference: referenceIn(image) })
    expect(measurement).not.toBeNull()
    expect(Math.abs(measurement!.lengthMm - 270)).toBeLessThan(2)
  })

  it('says how sure it is', () => {
    const image = photograph({ pixelsPerMm: 3.2 })
    const measurement = measureFoot(image, { reference: referenceIn(image) })!
    expect(['high', 'medium', 'low']).toContain(measurement.confidence)
    expect(measurement.reasons.length).toBeGreaterThan(0)
  })

  it('puts the marks back on the photograph', () => {
    const image = photograph({ pixelsPerMm: 3.2 })
    const measurement = measureFoot(image, { reference: referenceIn(image) })!

    // The heel and the toe have to be on the picture, and the foot's centre
    // has to be near where the foot was drawn.
    expect(measurement.heel.x).toBeGreaterThan(0)
    expect(measurement.heel.y).toBeGreaterThan(0)
    expect(measurement.toe.x).toBeLessThan(image.width)
    expect(measurement.toe.y).toBeLessThan(image.height)

    const middle = {
      x: (measurement.heel.x + measurement.toe.x) / 2,
      y: (measurement.heel.y + measurement.toe.y) / 2,
    }
    expect(middle.x).toBeCloseTo(image.width * 0.42, -1)
    expect(middle.y).toBeCloseTo(image.height * 0.52, -1)
  })

  it('measures the distance between two marks the user has moved', () => {
    const image = photograph({ pixelsPerMm: 3.2 })
    const reference = referenceIn(image)
    const measurement = measureFoot(image, { reference })!

    const between = measureBetween(image, reference, measurement.heel, measurement.toe)
    expect(between).not.toBeNull()
    expect(between!.lengthMm).toBeCloseTo(measurement.lengthMm, 0)

    // Ten millimetres further apart is ten millimetres longer.
    const further: Point = {
      x: measurement.toe.x,
      y: measurement.toe.y - 10 * (image.width / 340),
    }
    const longer = measureBetween(image, reference, measurement.heel, further)!
    expect(longer.lengthMm).toBeCloseTo(measurement.lengthMm + 10, 0)
  }, 15_000)
})
