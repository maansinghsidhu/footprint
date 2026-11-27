/**
 * Telling a foot from a sheet of paper.
 *
 * The paper is whatever colour it happens to be in the photograph, so the
 * app learns the paper's colour from the picture and then looks for the
 * pixels that are a different colour from it.
 *
 * The comparison is on colour and not on brightness, because the shadow
 * a foot casts on the paper is the same colour as the foot and only
 * darker. A shadow that is counted as a foot makes the foot longer than
 * it is, and the shadow is always on one side, so the error is always in
 * the same direction.
 */
import { chromaDistance } from './pixels'
import { close, connectedComponents, erode, open, pointInQuad } from './regions'
import type { PixelImage, Point, Quad } from './types'

/**
 * The colour most of the picture is.
 *
 * The paper is the largest thing in the photograph, so the middle of the
 * colours is the paper. The median is used rather than the average
 * because one dark foot does not move the middle of a hundred shades.
 */
export function dominantColour(image: PixelImage): [number, number, number] {
  const { width, height, data } = image
  const count = width * height
  const step = Math.max(1, Math.floor(count / 20000))

  const reds: number[] = []
  const greens: number[] = []
  const blues: number[] = []

  for (let i = 0; i < count; i += step) {
    const at = i * 4
    reds.push(data[at])
    greens.push(data[at + 1])
    blues.push(data[at + 2])
  }

  if (reds.length === 0) return [255, 255, 255]
  reds.sort((a, b) => a - b)
  greens.sort((a, b) => a - b)
  blues.sort((a, b) => a - b)
  const middle = Math.floor(reds.length / 2)
  return [reds[middle], greens[middle], blues[middle]]
}

/**
 * The colour of the paper, learned from around the reference.
 *
 * The reference sits on the paper, so the paper is the colour of the band
 * just outside it. Learning it from the whole picture does not work: the
 * picture has the floor in it, and after the picture is put flat the
 * corners of the flat picture are floor.
 */
export function colourAround(image: PixelImage, quad: Quad, band: number): [number, number, number] {
  const { width, height, data } = image
  const corners = [quad.origin, quad.along, quad.opposite, quad.across]

  const reds: number[] = []
  const greens: number[] = []
  const blues: number[] = []

  const step = Math.max(1, Math.floor((width * height) / 40000))

  for (let i = 0; i < width * height; i += step) {
    const x = (i % width) + 0.5
    const y = Math.floor(i / width) + 0.5

    if (pointInQuad(x, y, corners)) continue

    // How far is it from the reference?
    let nearest = Infinity
    for (let side = 0; side < 4; side += 1) {
      const a = corners[side]
      const b = corners[(side + 1) % 4]
      nearest = Math.min(nearest, distanceToSegment(x, y, a, b))
    }
    if (nearest > band) continue

    const at = i * 4
    reds.push(data[at])
    greens.push(data[at + 1])
    blues.push(data[at + 2])
  }

  if (reds.length === 0) return dominantColour(image)
  reds.sort((a, b) => a - b)
  greens.sort((a, b) => a - b)
  blues.sort((a, b) => a - b)
  const middle = Math.floor(reds.length / 2)
  return [reds[middle], greens[middle], blues[middle]]
}

/** The distance from a point to a line segment. */
function distanceToSegment(
  x: number,
  y: number,
  a: Point,
  b: Point,
): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const lengthSquared = dx * dx + dy * dy
  if (lengthSquared < 1e-9) return Math.hypot(x - a.x, y - a.y)
  let t = ((x - a.x) * dx + (y - a.y) * dy) / lengthSquared
  t = Math.max(0, Math.min(1, t))
  return Math.hypot(x - (a.x + t * dx), y - (a.y + t * dy))
}

/**
 * The mask of the things in the picture that are not the paper.
 *
 * The threshold is on the distance in colour, so it is a number between
 * zero and one that does not depend on how the picture is lit.
 */
export function notPaperMask(
  image: PixelImage,
  paper: [number, number, number],
  sensitivity = 0.12,
): Uint8Array {
  const distance = chromaDistance(image, paper)
  const mask = new Uint8Array(distance.length)
  for (let i = 0; i < mask.length; i += 1) mask[i] = distance[i] > sensitivity ? 1 : 0
  return mask
}

/**
 * Clean the mask up.
 *
 * The specks go, the holes get filled, and a thin line of shadow along
 * the edge of the foot is taken off.
 */
export function tidyMask(
  mask: Uint8Array,
  width: number,
  height: number,
  pixelsPerMm: number,
): Uint8Array {
  const speck = Math.max(1, Math.round(pixelsPerMm * 2))
  const cleaned = open(mask, width, height, speck)
  return close(cleaned, width, height, Math.max(1, Math.round(pixelsPerMm * 1.5)))
}

/**
 * The pixels of the biggest shape in a mask.
 *
 * A shape that runs off the edge of the picture is not the foot: it is
 * the floor around the paper, or the table, or the edge of the sheet.
 * Those are left out when there is something else to measure.
 */
export function biggestShape(
  mask: Uint8Array,
  width: number,
  height: number,
): { pixels: Point[]; area: number; left: number; top: number; right: number; bottom: number } | null {
  const regions = connectedComponents(mask, width, height)

  const inside = regions.list.filter(
    (region) =>
      region.left > 0 &&
      region.top > 0 &&
      region.right < width - 1 &&
      region.bottom < height - 1,
  )
  const region = inside[0] ?? regions.list[0]
  if (!region || region.area < 16) return null

  const pixels: Point[] = []
  for (let i = 0; i < regions.labels.length; i += 1) {
    if (regions.labels[i] === region.label) pixels.push({ x: i % width, y: Math.floor(i / width) })
  }

  return { pixels, ...region }
}

/** Take a shape away from a mask. */
export function removeShape(
  mask: Uint8Array,
  width: number,
  height: number,
  shape: { left: number; top: number; right: number; bottom: number },
  padding = 2,
): Uint8Array {
  const out = new Uint8Array(mask)
  // The box comes from a map, so its corners are not whole numbers, and an
  // array index that is not a whole number is not an index at all.
  const from = Math.max(0, Math.floor(shape.top - padding))
  const to = Math.min(height - 1, Math.ceil(shape.bottom + padding))
  const left = Math.max(0, Math.floor(shape.left - padding))
  const right = Math.min(width - 1, Math.ceil(shape.right + padding))

  for (let y = from; y <= to; y += 1) {
    for (let x = left; x <= right; x += 1) {
      out[y * width + x] = 0
    }
  }
  return out
}

/** Take the edge of a shape off, so that a shadow does not count. */
export function shrink(shape: Uint8Array, width: number, height: number, radius: number): Uint8Array {
  return erode(shape, width, height, radius)
}
