/**
 * Photographs, drawn rather than taken.
 *
 * The tests need pictures where the answer is known to the millimetre, and
 * the only way to get those is to draw them. This is the drawing.
 */
import type { PixelImage, Point } from './types'
import { CARD_MM } from './detect'

/** A picture of one colour. */
export function blank(width: number, height: number, colour: [number, number, number]): PixelImage {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let i = 0; i < width * height; i += 1) {
    data[i * 4] = colour[0]
    data[i * 4 + 1] = colour[1]
    data[i * 4 + 2] = colour[2]
    data[i * 4 + 3] = 255
  }
  return { width, height, data }
}

/** Put one pixel. */
export function paint(image: PixelImage, x: number, y: number, colour: [number, number, number]): void {
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) return
  const at = (Math.round(y) * image.width + Math.round(x)) * 4
  image.data[at] = colour[0]
  image.data[at + 1] = colour[1]
  image.data[at + 2] = colour[2]
}

/** Whether a point is inside a shape. */
export function inside(x: number, y: number, corners: Point[]): boolean {
  let result = false
  for (let i = 0, j = corners.length - 1; i < corners.length; j = i, i += 1) {
    const a = corners[i]
    const b = corners[j]
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) {
      result = !result
    }
  }
  return result
}

/** Fill in a quadrilateral, one pixel at a time. */
export function fillQuad(
  image: PixelImage,
  corners: Point[],
  colour: [number, number, number],
): void {
  const minX = Math.floor(Math.min(...corners.map((corner) => corner.x)))
  const maxX = Math.ceil(Math.max(...corners.map((corner) => corner.x)))
  const minY = Math.floor(Math.min(...corners.map((corner) => corner.y)))
  const maxY = Math.ceil(Math.max(...corners.map((corner) => corner.y)))

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      if (inside(x + 0.5, y + 0.5, corners)) paint(image, x, y, colour)
    }
  }
}

/** The corners of a rectangle turned by an angle. */
export function rectangle(centre: Point, width: number, height: number, angle: number): Point[] {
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
    x: centre.x + x * cos - y * sin,
    y: centre.y + x * sin + y * cos,
  }))
}

/**
 * A foot: long, narrow, with a rounded heel and a wider ball.
 *
 * The shape a foot makes from above, with the toes at one end. The size
 * is given in millimetres and turned into pixels with the scale of the
 * picture.
 */
export function footShape(
  centre: Point,
  lengthMm: number,
  widthMm: number,
  pixelsPerMm: number,
  angle = 0,
): Point[] {
  const points: Point[] = []
  const steps = 300
  for (let i = 0; i < steps; i += 1) {
    const t = (i / steps) * Math.PI * 2
    const along = (lengthMm / 2) * (0.86 + 0.14 * Math.abs(Math.cos(t)))
    const across = (widthMm / 2) * (1 - 0.12 * Math.max(0, -Math.cos(t)))
    const x = across * Math.sin(t) * pixelsPerMm
    const y = -along * Math.cos(t) * pixelsPerMm
    points.push({
      x: centre.x + x * Math.cos(angle) - y * Math.sin(angle),
      y: centre.y + x * Math.sin(angle) + y * Math.cos(angle),
    })
  }
  return points
}

/** Fill in a shape from a list of points. */
export function fillShape(image: PixelImage, points: Point[], colour: [number, number, number]): void {
  const minX = Math.floor(Math.min(...points.map((point) => point.x)))
  const maxX = Math.ceil(Math.max(...points.map((point) => point.x)))
  const minY = Math.floor(Math.min(...points.map((point) => point.y)))
  const maxY = Math.ceil(Math.max(...points.map((point) => point.y)))

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      if (inside(x + 0.5, y + 0.5, points)) paint(image, x, y, colour)
    }
  }
}

/** How a photograph of a foot is put together. */
export interface PhotographOptions {
  /** How many pixels a millimetre is. */
  pixelsPerMm: number
  /** The length of the foot. */
  footLengthMm?: number
  /** The width of the foot. */
  footWidthMm?: number
  /** How far the card is turned, in radians. */
  cardAngle?: number
  /** How far the foot is turned, in radians. */
  footAngle?: number
  /** How much noise to add. */
  noise?: number
  /** The colour of the floor. */
  floorColour?: [number, number, number]
  /** The colour of the paper. */
  paperColour?: [number, number, number]
  /** The colour of the foot. */
  footColour?: [number, number, number]
  /** The colour of the card. */
  cardColour?: [number, number, number]
  /** Whether to put the card in at all. */
  withCard?: boolean
}

/**
 * A photograph of a foot on paper with a bank card beside it.
 */
export function photograph(options: PhotographOptions): PixelImage {
  const pixelsPerMm = options.pixelsPerMm
  const footLengthMm = options.footLengthMm ?? 270
  const footWidthMm = options.footWidthMm ?? 96

  const width = Math.round(340 * pixelsPerMm)
  const height = Math.round(430 * pixelsPerMm)
  const image = blank(width, height, options.floorColour ?? [118, 110, 98])

  // The paper, filling most of the picture.
  fillQuad(
    image,
    rectangle({ x: width / 2, y: height / 2 }, 300 * pixelsPerMm, 390 * pixelsPerMm, 0.04),
    options.paperColour ?? [238, 236, 230],
  )

  // The foot, pointing up the picture.
  const footCentre = { x: width * 0.42, y: height * 0.52 }
  fillShape(
    image,
    footShape(footCentre, footLengthMm, footWidthMm, pixelsPerMm, options.footAngle ?? 0.05),
    options.footColour ?? [206, 162, 132],
  )

  // The bank card, beside the foot.
  if (options.withCard !== false) {
    const card = rectangle(
      { x: width * 0.75, y: height * 0.66 },
      CARD_MM.width * pixelsPerMm,
      CARD_MM.height * pixelsPerMm,
      options.cardAngle ?? -0.22,
    )
    fillQuad(image, card, options.cardColour ?? [58, 92, 158])
  }

  if (options.noise) {
    let seed = 12345
    for (let i = 0; i < image.data.length; i += 1) {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff
      const noise = ((seed >> 16) % 100) / 100 - 0.5
      image.data[i] = Math.max(0, Math.min(255, image.data[i] + noise * options.noise))
    }
  }

  return image
}
