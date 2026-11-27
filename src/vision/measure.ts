/**
 * The whole measurement, from a photograph to a length of foot.
 *
 * The reference is put flat, the foot is found on the flat picture, and
 * the heel and the toe are found on the foot. Everything from there on is
 * in millimetres.
 */
import { convexHull } from './contour'
import { principalAxis } from './geometry'
import { applyHomography, homographyFromQuad, invertHomography, warpToMillimetres } from './homography'
import { biggestShape, colourAround, notPaperMask, removeShape, tidyMask } from './segment'
import type { Confidence, FootMeasurement, Homography, PixelImage, Point, Reference } from './types'

/** How many pixels a millimetre is in the flat picture. */
export const PIXELS_PER_MM = 6

/** The most pixels the flat picture is allowed to have. */
const MAX_PLANE_PIXELS = 3_500_000

/** How the measuring can be done. */
export interface MeasureOptions {
  /** The reference the picture is measured against. */
  reference: Reference
  /** How many pixels a millimetre is in the flat picture. */
  pixelsPerMm?: number
}

/**
 * Measure a foot in a photograph.
 *
 * Returns null when the foot could not be found, which is a different
 * thing from finding it and being unsure: the app says which happened.
 */
export function measureFoot(image: PixelImage, options: MeasureOptions): FootMeasurement | null {
  const reference = options.reference

  const toPlane = homographyFromQuad(reference.quad, reference.millimetres)
  if (!toPlane) return null

  // The reference is only part of the picture, so the flat picture has to
  // be big enough to hold the whole of it.
  const corners: Point[] = [
    { x: 0, y: 0 },
    { x: image.width, y: 0 },
    { x: image.width, y: image.height },
    { x: 0, y: image.height },
  ]
  const mapped = corners.map((corner) => applyHomography(toPlane, corner))

  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  for (const point of mapped) {
    left = Math.min(left, point.x)
    top = Math.min(top, point.y)
    right = Math.max(right, point.x)
    bottom = Math.max(bottom, point.y)
  }

  const planeWidth = right - left
  const planeHeight = bottom - top
  if (!Number.isFinite(planeWidth) || !Number.isFinite(planeHeight)) return null
  if (planeWidth <= 0 || planeHeight <= 0) return null

  // A phone has to be able to do this in a second, so the flat picture
  // is not made any bigger than it needs to be.
  const wanted = options.pixelsPerMm ?? PIXELS_PER_MM
  const pixelsPerMm = Math.min(
    wanted,
    Math.sqrt(MAX_PLANE_PIXELS / (planeWidth * planeHeight)),
  )
  if (pixelsPerMm < 1.5) return null

  const shift = translateHomography(-left, -top)
  const planeHomography = composeHomography(shift, toPlane)

  const plane = warpToMillimetres(
    image,
    planeHomography,
    { width: planeWidth, height: planeHeight },
    pixelsPerMm,
  )

  // The paper is the colour of the band around the reference, and then
  // everything that is not the paper is found.
  const band = Math.max(4, Math.round((reference.millimetres.width / 12) * pixelsPerMm))
  const paper = colourAround(image, reference.quad, band)
  let mask = notPaperMask(plane, paper)
  mask = tidyMask(mask, plane.width, plane.height, pixelsPerMm)

  // A bank card is a solid thing in the picture and it is not the foot, so
  // it is taken away. The marks on the printed sheet are four small squares
  // in the corners, and the rectangle they make holds the whole sheet, so
  // nothing is taken away for those.
  if (reference.kind === 'card') {
    const referenceBox = referenceBoxInPlane(reference, planeHomography, pixelsPerMm)
    if (referenceBox) {
      mask = removeShape(mask, plane.width, plane.height, referenceBox, Math.round(pixelsPerMm * 2))
    }
  }

  const shape = biggestShape(mask, plane.width, plane.height)
  if (!shape) return null

  // The shape the foot makes, and the long axis of it.
  const hull = convexHull(shape.pixels)
  const axis = principalAxis(hull)
  if (!axis) return null

  // The heel and the toe are the two ends of the foot along its axis. The
  // axis is measured from the middle of the foot, not from the corner of
  // the picture.
  const centreAlong = axis.centre.x * axis.along.x + axis.centre.y * axis.along.y
  const centreAcross = axis.centre.x * axis.across.x + axis.centre.y * axis.across.y

  let heel: Point | null = null
  let toe: Point | null = null
  let heelAlong = Infinity
  let toeAlong = -Infinity
  let widest = 0
  let ballAlong = 0

  for (const point of hull) {
    const along = point.x * axis.along.x + point.y * axis.along.y - centreAlong
    const across = point.x * axis.across.x + point.y * axis.across.y - centreAcross
    if (along < heelAlong) {
      heelAlong = along
      heel = point
    }
    if (along > toeAlong) {
      toeAlong = along
      toe = point
    }
    if (Math.abs(across) > widest) {
      widest = Math.abs(across)
      ballAlong = along
    }
  }

  if (!heel || !toe) return null

  const lengthMm = (toeAlong - heelAlong) / pixelsPerMm
  const widthMm = (widest * 2) / pixelsPerMm
  const ballMm = (ballAlong - heelAlong) / pixelsPerMm

  // Back to the picture, so that the marks can be put on the photograph.
  // The flat picture is in pixels and the map is in millimetres.
  const fromPlane = invertHomography(planeHomography)
  const toPicture = (point: Point): Point =>
    fromPlane
      ? applyHomography(fromPlane, { x: point.x / pixelsPerMm, y: point.y / pixelsPerMm })
      : point
  const heelInPicture = toPicture(heel)
  const toeInPicture = toPicture(toe)

  const { confidence, reasons } = judge(
    reference,
    lengthMm,
    widthMm,
    plane,
    shape.pixels.length,
    paper,
    pixelsPerMm,
  )

  return {
    lengthMm,
    widthMm,
    ballMm,
    heel: heelInPicture,
    toe: toeInPicture,
    confidence,
    reasons,
    reference,
    toMillimetres: planeHomography,
  }
}

/**
 * The length between two marks the user has put on the photograph.
 *
 * The marks are in the picture's pixels, and the picture is not flat, so
 * they are put flat first and measured there. Measuring them in the
 * picture would be wrong by however much the camera was tilted.
 */
export function measureBetween(
  image: PixelImage,
  reference: Reference,
  heel: Point,
  toe: Point,
  pixelsPerMm: number = PIXELS_PER_MM,
): { lengthMm: number; widthMm: number } | null {
  const toPlane = homographyFromQuad(reference.quad, reference.millimetres)
  if (!toPlane) return null

  const heelFlat = applyHomography(toPlane, heel)
  const toeFlat = applyHomography(toPlane, toe)
  const lengthMm = Math.hypot(toeFlat.x - heelFlat.x, toeFlat.y - heelFlat.y)

  // The width comes from the foot itself, so it is measured on the flat
  // picture the same way as before.
  const corners: Point[] = [
    { x: 0, y: 0 },
    { x: image.width, y: 0 },
    { x: image.width, y: image.height },
    { x: 0, y: image.height },
  ]
  const mapped = corners.map((corner) => applyHomography(toPlane, corner))
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  for (const point of mapped) {
    left = Math.min(left, point.x)
    top = Math.min(top, point.y)
    right = Math.max(right, point.x)
    bottom = Math.max(bottom, point.y)
  }
  const shift = translateHomography(-left, -top)
  const planeHomography = composeHomography(shift, toPlane)
  const plane = warpToMillimetres(
    image,
    planeHomography,
    { width: right - left, height: bottom - top },
    pixelsPerMm,
  )

  const paper = colourAround(image, reference.quad, Math.max(4, Math.round((reference.millimetres.width / 12) * pixelsPerMm)))
  let mask = notPaperMask(plane, paper)
  mask = tidyMask(mask, plane.width, plane.height, pixelsPerMm)
  if (reference.kind === 'card') {
    const referenceBox = referenceBoxInPlane(reference, planeHomography, pixelsPerMm)
    if (referenceBox) {
      mask = removeShape(mask, plane.width, plane.height, referenceBox, Math.round(pixelsPerMm * 2))
    }
  }

  const shape = biggestShape(mask, plane.width, plane.height)
  if (!shape) return { lengthMm, widthMm: 0 }

  const hull = convexHull(shape.pixels)
  const axis = principalAxis(hull)
  if (!axis) return { lengthMm, widthMm: 0 }
  const centreAcross = axis.centre.x * axis.across.x + axis.centre.y * axis.across.y

  let widest = 0
  for (const point of hull) {
    const across = point.x * axis.across.x + point.y * axis.across.y - centreAcross
    widest = Math.max(widest, Math.abs(across))
  }

  return { lengthMm, widthMm: (widest * 2) / pixelsPerMm }
}

/**
 * How sure the answer is, and why.
 *
 * Three things can go wrong: the reference was not found well, the foot
 * was not found well, or the foot is cut off by the edge of the picture.
 */
function judge(
  reference: Reference,
  lengthMm: number,
  widthMm: number,
  plane: PixelImage,
  footPixels: number,
  paper: [number, number, number],
  pixelsPerMm: number,
): { confidence: Confidence; reasons: string[] } {
  const reasons: string[] = []
  let score = 0

  // The reference.
  if (reference.score >= 0.7) {
    score += 2
  } else if (reference.score >= 0.4) {
    score += 1
    reasons.push('The reference was not found cleanly, so the scale may be a little out.')
  } else {
    reasons.push('The reference was not found well, so the scale cannot be trusted.')
  }

  // The foot itself.
  const ratio = widthMm > 0 ? lengthMm / widthMm : 0
  if (ratio >= 2 && ratio <= 4) {
    score += 2
  } else if (ratio > 0) {
    score += 1
    reasons.push('The shape that was found does not look much like a foot.')
  }

  // The size of the foot, against the size of the picture.
  const footAreaMm2 = footPixels / (pixelsPerMm * pixelsPerMm)
  if (footAreaMm2 > 3000) {
    score += 1
  } else {
    reasons.push('The foot is small in the picture, so the marks are coarse.')
  }

  // The colour of the foot against the paper.
  let separation = 0
  for (let i = 0; i < plane.data.length; i += 4 * 37) {
    const chroma = [
      (plane.data[i + 2] - plane.data[i + 1]) / (plane.data[i + 1] || 1),
      (plane.data[i] - plane.data[i + 1]) / (plane.data[i + 1] || 1),
    ]
    const target = [
      (paper[2] - paper[1]) / (paper[1] || 1),
      (paper[0] - paper[1]) / (paper[1] || 1),
    ]
    separation += Math.hypot(chroma[0] - target[0], chroma[1] - target[1])
  }
  const averageSeparation = separation / (plane.data.length / (4 * 37))
  if (averageSeparation > 0.05) {
    score += 1
  } else {
    reasons.push('The light is flat, so the foot does not stand out from the paper.')
  }

  if (lengthMm < 60 || lengthMm > 400) {
    reasons.push('The length that came out is not a length of foot, so the picture is wrong.')
    score -= 3
  }

  const confidence: Confidence = score >= 5 ? 'high' : score >= 3 ? 'medium' : 'low'
  if (confidence === 'high') {
    reasons.unshift('The reference and the foot were both found cleanly.')
  }
  if (confidence === 'low' && reasons.length === 0) {
    reasons.push('The picture is not clear enough to be sure.')
  }

  return { confidence, reasons }
}

/** The box the reference occupies on the flat picture, in its pixels. */
function referenceBoxInPlane(
  reference: Reference,
  planeHomography: Homography,
  pixelsPerMm: number,
): { left: number; top: number; right: number; bottom: number } | null {
  const corners: Point[] = [
    reference.quad.origin,
    reference.quad.along,
    reference.quad.opposite,
    reference.quad.across,
  ]
  const mapped = corners.map((corner) => applyHomography(planeHomography, corner))

  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  for (const point of mapped) {
    left = Math.min(left, point.x)
    top = Math.min(top, point.y)
    right = Math.max(right, point.x)
    bottom = Math.max(bottom, point.y)
  }
  if (!Number.isFinite(left)) return null

  // The flat picture is in pixels, and the map is in millimetres.
  return {
    left: left * pixelsPerMm,
    top: top * pixelsPerMm,
    right: right * pixelsPerMm,
    bottom: bottom * pixelsPerMm,
  }
}

/** A homography that moves everything by a distance. */
export function translateHomography(dx: number, dy: number): Homography {
  return [1, 0, dx, 0, 1, dy, 0, 0, 1]
}

/** Two homographies, one after the other. */
export function composeHomography(after: Homography, before: Homography): Homography {
  const multiply = (a: Homography, b: Homography): Homography => {
    const out = new Array<number>(9).fill(0)
    for (let row = 0; row < 3; row += 1) {
      for (let column = 0; column < 3; column += 1) {
        let sum = 0
        for (let k = 0; k < 3; k += 1) {
          sum += a[row * 3 + k] * b[k * 3 + column]
        }
        out[row * 3 + column] = sum
      }
    }
    return out
  }
  return multiply(after, before)
}

