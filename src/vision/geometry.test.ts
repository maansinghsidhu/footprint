import { describe, expect, it } from 'vitest'
import {
  applyHomography,
  homographyFromPoints,
  homographyFromQuad,
  invertHomography,
} from '@/vision/homography'
import {
  fitLine,
  intersect,
  minimumRectangle,
  moveQuadCorner,
  principalAxis,
} from '@/vision/geometry'
import { convexHull } from '@/vision/contour'
import { connectedComponents, dilate, erode, maskInsideQuad } from '@/vision/regions'
import { otsu, blur, grey, solidImage } from '@/vision/pixels'
import type { Point, Quad } from '@/vision/types'

/** The corners of a rectangle turned by an angle. */
function turnedRectangle(width: number, height: number, angle: number, offset: Point): Point[] {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  return (
    [
      [-width / 2, -height / 2],
      [width / 2, -height / 2],
      [width / 2, height / 2],
      [-width / 2, height / 2],
    ] as [number, number][]
  ).map(([x, y]) => ({
    x: offset.x + x * cos - y * sin,
    y: offset.y + x * sin + y * cos,
  }))
}

/** A foot: long, narrow, with a rounded heel. */
function syntheticFoot(lengthMm: number, widthMm: number, steps = 240): Point[] {
  const points: Point[] = []
  for (let i = 0; i < steps; i += 1) {
    const t = (i / steps) * Math.PI * 2
    const along = (lengthMm / 2) * (0.86 + 0.14 * Math.abs(Math.cos(t)))
    const across = (widthMm / 2) * (1 - 0.12 * Math.max(0, -Math.cos(t)))
    points.push({ x: along * Math.cos(t), y: across * Math.sin(t) })
  }
  return points
}

describe('the map from a photograph to a plane', () => {
  it('puts a bank card back where it belongs', () => {
    // A card at an angle in a picture, and the same card flat on a table.
    const source = turnedRectangle(400, 252, 0.2, { x: 300, y: 200 })
    const target = [
      { x: 0, y: 0 },
      { x: 85.6, y: 0 },
      { x: 85.6, y: 53.98 },
      { x: 0, y: 53.98 },
    ]

    const homography = homographyFromPoints(source, target)!
    expect(homography).not.toBeNull()

    for (let i = 0; i < 4; i += 1) {
      const mapped = applyHomography(homography, source[i])
      expect(mapped.x).toBeCloseTo(target[i].x, 6)
      expect(mapped.y).toBeCloseTo(target[i].y, 6)
    }
  })

  it('puts the middle of the card in the middle of the card', () => {
    const source = turnedRectangle(400, 252, 0.2, { x: 300, y: 200 })
    const homography = homographyFromPoints(source, [
      { x: 0, y: 0 },
      { x: 85.6, y: 0 },
      { x: 85.6, y: 53.98 },
      { x: 0, y: 53.98 },
    ])!
    const middle = applyHomography(homography, { x: 300, y: 200 })
    expect(middle.x).toBeCloseTo(42.8, 6)
    expect(middle.y).toBeCloseTo(26.99, 6)
  })

  it('can be turned back the other way', () => {
    const source = turnedRectangle(400, 252, 0.35, { x: 300, y: 200 })
    const homography = homographyFromPoints(source, [
      { x: 0, y: 0 },
      { x: 85.6, y: 0 },
      { x: 85.6, y: 53.98 },
      { x: 0, y: 53.98 },
    ])!
    const inverse = invertHomography(homography)!
    const there = applyHomography(homography, source[2])
    const back = applyHomography(inverse, there)
    expect(back.x).toBeCloseTo(source[2].x, 6)
    expect(back.y).toBeCloseTo(source[2].y, 6)
  })

  it('takes the corners of a quadrilateral in order', () => {
    const quad: Quad = {
      origin: { x: 10, y: 20 },
      along: { x: 110, y: 40 },
      opposite: { x: 95, y: 140 },
      across: { x: 5, y: 120 },
    }
    const homography = homographyFromQuad(quad, { width: 85.6, height: 53.98 })!
    const mapped = applyHomography(homography, quad.opposite)
    expect(mapped.x).toBeCloseTo(85.6, 6)
    expect(mapped.y).toBeCloseTo(53.98, 6)
  })

  it('moves one corner of a quad without shifting the opposite corner', () => {
    const quad: Quad = {
      origin: { x: 100, y: 100 },
      along: { x: 271.2, y: 100 },
      opposite: { x: 271.2, y: 207.96 },
      across: { x: 100, y: 207.96 },
    }

    const movedOrigin = moveQuadCorner(quad, 0, { x: 120, y: 115 })
    expect(movedOrigin).toEqual({
      origin: { x: 120, y: 115 },
      along: quad.along,
      opposite: quad.opposite,
      across: quad.across,
    })

    const movedOpposite = moveQuadCorner(quad, 2, { x: 300, y: 240 })
    expect(movedOpposite).toEqual({
      origin: quad.origin,
      along: quad.along,
      opposite: { x: 300, y: 240 },
      across: quad.across,
    })

    expect(moveQuadCorner(quad, -1, { x: 0, y: 0 })).toEqual(quad)
    expect(moveQuadCorner(quad, 4, { x: 0, y: 0 })).toEqual(quad)
  })
})

describe('the shape of a rectangle', () => {
  it('finds the sides of a rectangle that is not straight on', () => {
    const corners = turnedRectangle(300, 190, 0.35, { x: 300, y: 200 })
    const rectangle = minimumRectangle(corners)!
    expect(rectangle.width).toBeCloseTo(300, 3)
    expect(rectangle.height).toBeCloseTo(190, 3)
    expect(rectangle.area).toBeCloseTo(300 * 190, 0)
  })

  it('finds the long axis of a shape and how big it is', () => {
    const foot = syntheticFoot(270, 96)
    const axis = principalAxis(foot)!
    expect(axis.span).toBeCloseTo(270, 1)
    expect(axis.width).toBeCloseTo(96, 1)
  })

  it('fills in a shape and keeps its ends', () => {
    const foot = syntheticFoot(270, 96)
    const hull = convexHull(foot)
    expect(hull.length).toBeGreaterThan(4)

    // Every point of the foot is on the boundary of a shape that is nearly
    // convex, so the hull keeps them all, and the ends are the ends.
    const xs = hull.map((point) => point.x)
    const footXs = foot.map((point) => point.x)
    expect(Math.max(...xs)).toBeCloseTo(Math.max(...footXs), 6)
    expect(Math.min(...xs)).toBeCloseTo(Math.min(...footXs), 6)
  })
})

describe('lines', () => {
  it('fits a line through some points and finds where it crosses another', () => {
    const points = [
      { x: 0, y: 1 },
      { x: 1, y: 3 },
      { x: 2, y: 5 },
      { x: 3, y: 7 },
    ]
    const line = fitLine(points)!
    expect(line.a).toBeCloseTo(2, 6)
    expect(line.b).toBeCloseTo(1, 6)

    const crossing = intersect(line, { a: -1, b: 4 })!
    expect(crossing.x).toBeCloseTo(1, 6)
    expect(crossing.y).toBeCloseTo(3, 6)
  })
})

describe('the bits of a picture', () => {
  it('finds the parts of a mask that touch each other', () => {
    const width = 20
    const height = 20
    const mask = new Uint8Array(width * height)
    // A square in one corner and a square in the other.
    for (let y = 1; y < 5; y += 1) {
      for (let x = 1; x < 5; x += 1) mask[y * width + x] = 1
    }
    for (let y = 14; y < 18; y += 1) {
      for (let x = 14; x < 18; x += 1) mask[y * width + x] = 1
    }

    const regions = connectedComponents(mask, width, height)
    expect(regions.list.length).toBe(2)
    expect(regions.list[0].area).toBe(16)
    expect(regions.list[1].area).toBe(16)
  })

  it('takes the edges in and pushes them out', () => {
    const width = 10
    const height = 10
    const mask = new Uint8Array(width * height)
    for (let y = 2; y < 8; y += 1) {
      for (let x = 2; x < 8; x += 1) mask[y * width + x] = 1
    }

    const smaller = erode(mask, width, height, 1)
    const bigger = dilate(mask, width, height, 1)
    const count = (source: Uint8Array): number => source.reduce((sum, value) => sum + value, 0)

    expect(count(smaller)).toBe(16)
    expect(count(mask)).toBe(36)
    expect(count(bigger)).toBe(64)
  })

  it('knows what is inside a quadrilateral', () => {
    const mask = maskInsideQuad(10, 10, [
      { x: 1, y: 1 },
      { x: 8, y: 1 },
      { x: 8, y: 8 },
      { x: 1, y: 8 },
    ])
    expect(mask[0]).toBe(0)
    expect(mask[5 * 10 + 5]).toBe(1)
    expect(mask[9 * 10 + 9]).toBe(0)
  })
})

describe('the brightness of a picture', () => {
  it('splits a picture in two at the right place', () => {
    const dark = new Float32Array(100)
    const bright = new Float32Array(100)
    for (let i = 0; i < 100; i += 1) {
      dark[i] = 20
      bright[i] = 220
    }
    const mixed = new Float32Array([...dark, ...bright])
    const level = otsu(mixed)
    expect(level).toBeGreaterThanOrEqual(20)
    expect(level).toBeLessThan(220)

    // And the level does separate the two halves.
    const darkCount = mixed.filter((value) => value <= level).length
    expect(darkCount).toBe(100)
  })

  it('blurs without moving the picture about', () => {
    const image = solidImage(10, 10, [255, 255, 255])
    image.data[5 * 10 * 4 + 5 * 4] = 0
    const levels = grey(image)
    const blurred = blur(levels, 10, 10, 2)
    // The dark spot is spread out, not removed.
    expect(blurred[5 * 10 + 5]).toBeGreaterThan(0)
    expect(blurred[0]).toBeGreaterThan(200)
  })
})
