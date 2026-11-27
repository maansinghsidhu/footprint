/**
 * The vocabulary of the measuring.
 *
 * Everything in this folder works on plain buffers of pixels and points.
 * There is no canvas and no browser in here, so the whole of it can be run
 * on a picture the tests draw themselves.
 */

/** A picture: width, height and four bytes a pixel, red first. */
export interface PixelImage {
  width: number
  height: number
  /** Red, green, blue, and an unused fourth byte, a pixel at a time. */
  data: Uint8ClampedArray
}

/** A point in pixels, or in millimetres, or anywhere else. */
export interface Point {
  x: number
  y: number
}

/**
 * The four corners of the reference.
 *
 * They are in the reference's own frame, not the picture's: the origin is
 * one corner, the long side runs from it to the next corner, and the
 * short side runs from the origin to the fourth. That is what makes the
 * map to millimetres work, because a card lying at an angle has no "top
 * left" in the picture.
 */
export interface Quad {
  /** The corner that is the origin: 0, 0 in millimetres. */
  origin: Point
  /** The other end of the long side: the width in millimetres. */
  along: Point
  /** The corner opposite the origin: the width and the height. */
  opposite: Point
  /** The end of the short side: the height in millimetres. */
  across: Point
}

/** How sure the answer is. */
export type Confidence = 'high' | 'medium' | 'low'

/** The thing the photograph is measured against. */
export type ReferenceKind = 'card' | 'sheet'

/** The reference, and where it was found. */
export interface Reference {
  kind: ReferenceKind
  /** The corners of the reference in the picture's pixels. */
  quad: Quad
  /** How big the reference is, in millimetres. */
  millimetres: { width: number; height: number }
  /** How well the reference was found, from 0 to 1. */
  score: number
}

/**
 * The homography from the picture to millimetres.
 *
 * Nine numbers, the way a homography is written: the first three for x,
 * the next three for y and the last three for the divisor.
 */
export type Homography = number[]

/** What the measurement found. */
export interface FootMeasurement {
  /** The length of the foot, heel to the longest toe, in millimetres. */
  lengthMm: number
  /** The width of the foot at the ball, in millimetres. */
  widthMm: number
  /** From the heel to the ball, in millimetres. The Brannock's other measure. */
  ballMm: number
  /** The heel, in the picture's pixels. */
  heel: Point
  /** The longest toe, in the picture's pixels. */
  toe: Point
  /** How sure the answer is. */
  confidence: Confidence
  /** Why, in sentences a person can act on. */
  reasons: string[]
  /** The reference the measurement was made against. */
  reference: Reference
  /** The picture's pixels turned into millimetres. */
  toMillimetres: Homography
}

/** A blob of pixels found in a picture. */
export interface Region {
  /** Which pixels belong to it, a label for each. */
  label: number
  /** How many pixels it has. */
  area: number
  /** The box around it. */
  left: number
  top: number
  right: number
  bottom: number
}

/** The result of finding the regions in a mask. */
export interface Regions {
  /** A label for each pixel: 0 for none, then 1, 2, 3 and so on. */
  labels: Int32Array
  /** The regions themselves, in order. */
  list: Region[]
}
