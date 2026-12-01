/**
 * Finding the thing the picture is measured against.
 *
 * Two ways. A bank card, which is the same object in every country and
 * whose size is fixed at 85.60 by 53.98 millimetres. Or the printed
 * sheet, which has four black marks on it at known places, and those
 * marks are easier to find than the edges of a card in a shadow.
 *
 * Both give four corners, and from four corners the whole photograph can
 * be put flat.
 */
import { blur, grey, otsu, solidImage } from './pixels'
import { sobel } from './pixels'
import { close, connectedComponents, dilate, erode, maskInsideQuad } from './regions'
import { convexHull, polygonArea } from './contour'
import { fitLine, intersect, minimumRectangle, type MinimumRectangle } from './geometry'
import type { PixelImage, Point, Quad, Reference } from './types'

/** The size of a bank card, in millimetres. ISO/IEC 7810, ID-1. */
export const CARD_MM = { width: 85.6, height: 53.98 }

/** The size of an A4 sheet, in millimetres. */
export const A4_MM = { width: 210, height: 297 }

/** The size of a Letter sheet, in millimetres. */
export const LETTER_MM = { width: 215.9, height: 279.4 }

/** How close the shape of the reference has to be to the right shape. */
export interface DetectionOptions {
  /** How big the reference is. */
  millimetres: { width: number; height: number }
  /** The least a reference has to be in the picture, as a share of it. */
  minimumShare?: number
}

/** A reference that has been found, and how sure we are. */
export interface Detection {
  quad: Quad
  /** How well it was found, from 0 to 1. */
  score: number
}

/**
 * Find a bank card in a photograph.
 *
 * The card's edges are found first, then the shape that holds them, and
 * then the corners are sharpened by fitting a line to each side.
 */
export function findCard(image: PixelImage, options: DetectionOptions): Detection | null {
  const { width, height } = image
  const levels = grey(image)
  const smoothed = blur(levels, width, height, 2)
  const edges = sobel(smoothed, width, height)

  const level = otsu(edges.magnitude)
  const mask = new Uint8Array(edges.magnitude.length)
  for (let i = 0; i < mask.length; i += 1) {
    mask[i] = edges.magnitude[i] > level ? 1 : 0
  }

  // The edges of the card are joined into one piece, so that a break in
  // one of them does not lose the card.
  const joined = close(mask, width, height, Math.max(3, Math.round(width / 300)))
  const regions = connectedComponents(joined, width, height)
  const imageArea = width * height
  const minimumShare = options.minimumShare ?? 0.004

  let best: { quad: Quad; score: number } | null = null

  for (const region of regions.list) {
    if (region.area < imageArea * minimumShare) continue

    const pixels = pixelsOf(regions, region.label, width)
    if (pixels.length < 12) continue

    const hull = convexHull(pixels)
    const rectangle = minimumRectangle(hull)
    if (!rectangle) continue

    const score = scoreRectangle(rectangle, hull, options.millimetres, imageArea)
    if (score <= 0) continue

    if (!best || score > best.score) {
      best = { quad: refineCorners(edges.magnitude, width, height, rectangle), score }
    }
  }

  return best
}

/**
 * Find the four black marks on the printed sheet.
 *
 * The marks are squares, so they are found as dark blocks that are as
 * wide as they are tall.
 */
export function findSheetMarks(image: PixelImage): Detection | null {
  const { width, height } = image
  const levels = grey(image)
  const smoothed = blur(levels, width, height, 1)
  const level = otsu(smoothed)

  const mask = new Uint8Array(smoothed.length)
  for (let i = 0; i < mask.length; i += 1) mask[i] = smoothed[i] <= level ? 1 : 0

  const regions = connectedComponents(mask, width, height)
  const imageArea = width * height

  const squares: { centre: Point; size: number; pixels: Point[] }[] = []

  for (const region of regions.list) {
    if (region.area < imageArea * 0.00008) continue
    if (region.area > imageArea * 0.05) continue

    const boxWidth = region.right - region.left + 1
    const boxHeight = region.bottom - region.top + 1
    if (boxWidth < 4 || boxHeight < 4) continue

    // A square, and filled in.
    const squareness = Math.min(boxWidth, boxHeight) / Math.max(boxWidth, boxHeight)
    const fill = region.area / (boxWidth * boxHeight)
    if (squareness < 0.72 || fill < 0.62) continue

    const pixels = pixelsOf(regions, region.label, width)
    squares.push({
      centre: {
        x: (region.left + region.right) / 2,
        y: (region.top + region.bottom) / 2,
      },
      size: (boxWidth + boxHeight) / 2,
      pixels,
    })
  }

  if (squares.length < 4) return null

  // The four marks that are furthest apart, one in each quarter.
  const corners = pickFourCorners(squares)
  if (!corners) return null

  // The sheet's own frame, so that the long side is the width of the page.
  const centres = corners.map((mark) => mark.centre)
  const rectangle = minimumRectangle(centres)
  if (!rectangle) return null

  // Each mark belongs to the corner of the frame nearest to it.
  const frame = rectangle.corners
  const ordered = frame.map((corner) => {
    let nearest = corners[0]
    let best = Infinity
    for (const mark of corners) {
      const distance = Math.hypot(mark.centre.x - corner.x, mark.centre.y - corner.y)
      if (distance < best) {
        best = distance
        nearest = mark
      }
    }
    return innerCorner(nearest, pictureCentre(corners))
  })

  return {
    quad: { origin: ordered[0], along: ordered[1], opposite: ordered[2], across: ordered[3] },
    score: 0.9,
  }
}

/** The middle of the marks. */
function pictureCentre(squares: { centre: Point }[]): Point {
  let x = 0
  let y = 0
  for (const square of squares) {
    x += square.centre.x
    y += square.centre.y
  }
  return { x: x / squares.length, y: y / squares.length }
}

/**
 * The four marks, one in each quarter of the picture.
 *
 * The quarters are found from the middle of the marks, and the mark that
 * is furthest from the middle in each quarter is the one that is used, so
 * that a speck of dirt does not take the place of a mark.
 */
function pickFourCorners(
  squares: { centre: Point; size: number; pixels: Point[] }[],
): { centre: Point; size: number; pixels: Point[] }[] | null {
  if (squares.length < 4) return null

  let middleX = 0
  let middleY = 0
  for (const square of squares) {
    middleX += square.centre.x
    middleY += square.centre.y
  }
  middleX /= squares.length
  middleY /= squares.length

  const quarters: (typeof squares)[] = [[], [], [], []]
  for (const square of squares) {
    const right = square.centre.x >= middleX
    const bottom = square.centre.y >= middleY
    quarters[(right ? 2 : 0) + (bottom ? 1 : 0)].push(square)
  }

  if (quarters.some((quarter) => quarter.length === 0)) return null

  // The biggest mark in each quarter.
  return quarters.map((quarter) =>
    quarter.reduce((biggest, square) => (square.size > biggest.size ? square : biggest)),
  )
}

/**
 * The corner of a mark that points to the middle of the picture.
 *
 * The marks are squares with their corner pointing at the middle, which is
 * what the printed sheet does, so that the corner is unambiguous.
 */
function innerCorner(mark: { centre: Point; size: number; pixels: Point[] }, middle: Point): Point {
  // Which way is the middle from the mark?
  const dx = middle.x - mark.centre.x
  const dy = middle.y - mark.centre.y
  const length = Math.hypot(dx, dy) || 1
  const ux = dx / length
  const uy = dy / length

  let best = { x: mark.centre.x, y: mark.centre.y }
  let bestDistance = -Infinity

  for (const pixel of mark.pixels) {
    const distance = (pixel.x - mark.centre.x) * ux + (pixel.y - mark.centre.y) * uy
    if (distance > bestDistance) {
      bestDistance = distance
      best = pixel
    }
  }

  return best
}

/**
 * How well a rectangle matches the shape of the reference.
 *
 * The shape of the reference is the strongest clue: a bank card is 1.59
 * times as long as it is wide, and nothing else in the picture usually
 * is.
 */
function scoreRectangle(
  rectangle: MinimumRectangle,
  hull: Point[],
  millimetres: { width: number; height: number },
  pictureArea: number,
): number {
  const expected = millimetres.width / millimetres.height
  const actual = rectangle.width / rectangle.height
  const ratioError = Math.abs(actual - expected) / expected
  // The shape of a bank card is 1.59 to 1, and nothing else in a
  // photograph of a foot is anything like that.
  if (ratioError > 0.15) return 0

  const ratioScore = 1 - ratioError / 0.15

  // The hull of the outline has to fill the rectangle it fits in.
  const fill = polygonArea(hull) / Math.max(1, rectangle.area)
  const fillScore = Math.min(1, fill)

  // And it has to be a small thing in the picture, not the whole of it.
  const share = rectangle.area / pictureArea
  if (share > 0.25) return 0

  const sizeScore = Math.min(1, share / 0.02)

  return ratioScore * 0.55 + fillScore * 0.3 + sizeScore * 0.15
}

/**
 * Sharpen the corners of a rectangle.
 *
 * The rectangle that fits the outline has corners in about the right
 * place, but the outline is made of pixels and the edge of a card is
 * found a pixel or two inside it. That is a scale error of about one per
 * cent, which is two and a half millimetres on a foot, so each side is
 * found properly: for every pixel along the side, the strongest change in
 * brightness along the line across the side gives where the edge really
 * is.
 *
 * The corners stay in the rectangle's own frame: the first is the origin,
 * the long side runs from it to the second.
 */
export function refineCorners(
  magnitude: Float32Array,
  width: number,
  height: number,
  rectangle: MinimumRectangle,
): Quad {
  const corners = rectangle.corners
  const lines: (ReturnType<typeof fitLine> | null)[] = []

  for (let side = 0; side < 4; side += 1) {
    const a = corners[side]
    const b = corners[(side + 1) % 4]
    const sideLength = Math.hypot(b.x - a.x, b.y - a.y)
    if (sideLength < 8) {
      lines.push(null)
      continue
    }

    const ux = (b.x - a.x) / sideLength
    const uy = (b.y - a.y) / sideLength
    // Across the side, at right angles.
    const nx = -uy
    const ny = ux

    // The side is sampled along its length, away from the corners, and at
    // each sample the edge is found by the middle of the change in
    // brightness across the side.
    const along: Point[] = []
    const samples = Math.max(8, Math.round(sideLength / 6))
    const reach = Math.max(6, sideLength * 0.06)

    for (let step = 1; step < samples; step += 1) {
      const alongHere = (step / samples) * sideLength
      const x = a.x + ux * alongHere
      const y = a.y + uy * alongHere

      let total = 0
      let weighted = 0
      for (let offset = -reach; offset <= reach; offset += 0.5) {
        const px = Math.round(x + nx * offset)
        const py = Math.round(y + ny * offset)
        if (px < 0 || py < 0 || px >= width || py >= height) continue
        const value = magnitude[py * width + px]
        total += value
        weighted += value * offset
      }

      if (total <= 0) continue
      const edge = weighted / total
      along.push({ x: x + nx * edge, y: y + ny * edge })
    }

    lines.push(along.length >= 3 ? fitLine(along) : null)
  }

  const refined: Point[] = corners.map((corner, index) => {
    const before = lines[(index + 3) % 4]
    const after = lines[index]
    if (!before || !after) return corner
    const crossing = intersect(before, after)
    return crossing ?? corner
  })

  return {
    origin: refined[0],
    along: refined[1],
    opposite: refined[2],
    across: refined[3],
  }
}

/** The pixels of one region. */
export function pixelsOf(regions: { labels: Int32Array }, label: number, width: number): Point[] {
  const points: Point[] = []
  for (let i = 0; i < regions.labels.length; i += 1) {
    if (regions.labels[i] === label) points.push({ x: i % width, y: Math.floor(i / width) })
  }
  return points
}

/**
 * A centered fallback card quadrilateral matching the bank-card aspect ratio,
 * used when automatic reference detection finds neither a card nor sheet marks.
 */
export function fallbackCardQuad(width: number, height: number): Quad {
  const aspect = CARD_MM.width / CARD_MM.height
  const maxWidth = width * 0.28
  const maxHeight = height * 0.28
  const cardWidth = Math.min(maxWidth, maxHeight * aspect)
  const cardHeight = cardWidth / aspect
  const left = (width - cardWidth) / 2
  const top = (height - cardHeight) / 2
  return {
    origin: { x: left, y: top },
    along: { x: left + cardWidth, y: top },
    opposite: { x: left + cardWidth, y: top + cardHeight },
    across: { x: left, y: top + cardHeight },
  }
}

/** A fallback card reference (score 0) so the user can drag the blue corners onto the card. */
export function fallbackCardReference(width: number, height: number): Reference {
  return {
    kind: 'card',
    quad: fallbackCardQuad(width, height),
    millimetres: CARD_MM,
    score: 0,
  }
}

/** A picture of one colour, for the tests. */
export { solidImage, dilate, erode, maskInsideQuad }
