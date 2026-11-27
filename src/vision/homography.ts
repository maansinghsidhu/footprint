/**
 * Turning a picture of a thing into a picture of a plane.
 *
 * The reference is a flat thing in the photograph, and the photograph was
 * taken at an angle. A homography is the map from one to the other: it
 * takes the four corners of the reference and puts them where they belong
 * on a flat sheet of millimetres.
 */
import type { Homography, PixelImage, Point, Quad } from './types'

/**
 * Solve a set of equations, one per row, by taking the biggest pivot out
 * of the way and then subtracting.
 */
export function solveLinear(equations: number[][], values: number[]): number[] {
  const size = values.length
  const matrix = equations.map((row, i) => [...row, values[i]])

  for (let column = 0; column < size; column += 1) {
    let pivot = column
    for (let row = column + 1; row < size; row += 1) {
      if (Math.abs(matrix[row][column]) > Math.abs(matrix[pivot][column])) pivot = row
    }
    if (Math.abs(matrix[pivot][column]) < 1e-12) continue
    ;[matrix[column], matrix[pivot]] = [matrix[pivot], matrix[column]]

    const divider = matrix[column][column]
    for (let j = column; j <= size; j += 1) matrix[column][j] /= divider

    for (let row = 0; row < size; row += 1) {
      if (row === column) continue
      const factor = matrix[row][column]
      if (factor === 0) continue
      for (let j = column; j <= size; j += 1) matrix[row][j] -= factor * matrix[column][j]
    }
  }

  return matrix.map((row) => row[size])
}

/**
 * The map from four points to four other points.
 *
 * The eight numbers that are not the last one, found from the eight
 * equations that say where each of the four points has to end up.
 */
export function homographyFromPoints(source: Point[], target: Point[]): Homography | null {
  if (source.length !== 4 || target.length !== 4) return null

  const equations: number[][] = []
  const values: number[] = []

  for (let i = 0; i < 4; i += 1) {
    const { x, y } = source[i]
    const { x: u, y: v } = target[i]

    equations.push([x, y, 1, 0, 0, 0, -x * u, -y * u])
    values.push(u)
    equations.push([0, 0, 0, x, y, 1, -x * v, -y * v])
    values.push(v)
  }

  const solved = solveLinear(equations, values)
  if (solved.some((value) => !Number.isFinite(value))) return null
  solved.push(1)
  return solved
}

/**
 * The map from the four corners of a reference to a rectangle of
 * millimetres.
 *
 * The corners are in the reference's own frame, so the first one is the
 * origin and the rectangle is the reference's own size.
 */
export function homographyFromQuad(
  quad: Quad,
  millimetres: { width: number; height: number },
): Homography | null {
  const source = [quad.origin, quad.along, quad.opposite, quad.across]
  const target: Point[] = [
    { x: 0, y: 0 },
    { x: millimetres.width, y: 0 },
    { x: millimetres.width, y: millimetres.height },
    { x: 0, y: millimetres.height },
  ]
  return homographyFromPoints(source, target)
}

/** Where a point ends up. */
export function applyHomography(homography: Homography, point: Point): Point {
  const { x, y } = point
  const divisor = homography[6] * x + homography[7] * y + homography[8]
  if (Math.abs(divisor) < 1e-12) return { x: 0, y: 0 }
  return {
    x: (homography[0] * x + homography[1] * y + homography[2]) / divisor,
    y: (homography[3] * x + homography[4] * y + homography[5]) / divisor,
  }
}

/**
 * The map from millimetres back to the picture.
 *
 * Needed to put the marks back on the photograph, and to turn a mark the
 * user has dragged into a length of foot.
 */
export function invertHomography(homography: Homography): Homography | null {
  // The nine numbers of a homography are a matrix with a scale on it.
  const m = [
    [homography[0], homography[1], homography[2]],
    [homography[3], homography[4], homography[5]],
    [homography[6], homography[7], homography[8]],
  ]

  const determinant =
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])

  if (Math.abs(determinant) < 1e-18) return null

  const inverse: number[][] = [
    [
      (m[1][1] * m[2][2] - m[1][2] * m[2][1]) / determinant,
      (m[0][2] * m[2][1] - m[0][1] * m[2][2]) / determinant,
      (m[0][1] * m[1][2] - m[0][2] * m[1][1]) / determinant,
    ],
    [
      (m[1][2] * m[2][0] - m[1][0] * m[2][2]) / determinant,
      (m[0][0] * m[2][2] - m[0][2] * m[2][0]) / determinant,
      (m[0][2] * m[1][0] - m[0][0] * m[1][2]) / determinant,
    ],
    [
      (m[1][0] * m[2][1] - m[1][1] * m[2][0]) / determinant,
      (m[0][1] * m[2][0] - m[0][0] * m[2][1]) / determinant,
      (m[0][0] * m[1][1] - m[0][1] * m[1][0]) / determinant,
    ],
  ]

  return [...inverse[0], ...inverse[1], ...inverse[2]]
}

/**
 * A picture of the reference, straight on, in millimetres.
 *
 * Everything after this point is in millimetres, so the perspective has
 * been dealt with once and for all.
 *
 * The map that is given is from the picture's pixels to the millimetres,
 * and the map that is needed here is the other way about, so it is turned
 * round first.
 */
export function warpToMillimetres(
  image: PixelImage,
  homography: Homography,
  millimetres: { width: number; height: number },
  pixelsPerMm: number,
): PixelImage {
  const width = Math.max(1, Math.round(millimetres.width * pixelsPerMm))
  const height = Math.max(1, Math.round(millimetres.height * pixelsPerMm))
  const data = new Uint8ClampedArray(width * height * 4)

  const toPicture = invertHomography(homography)
  if (!toPicture) return { width, height, data }

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const point = applyHomography(toPicture, { x: x / pixelsPerMm, y: y / pixelsPerMm })
      const source = sampleBilinear(image, point)
      const at = (y * width + x) * 4
      data[at] = source[0]
      data[at + 1] = source[1]
      data[at + 2] = source[2]
      data[at + 3] = 255
    }
  }

  return { width, height, data }
}

/** The colour at a point, read from the four pixels around it. */
export function sampleBilinear(image: PixelImage, point: Point): [number, number, number] {
  const x = Math.max(0, Math.min(image.width - 1, point.x))
  const y = Math.max(0, Math.min(image.height - 1, point.y))

  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const x1 = Math.min(image.width - 1, x0 + 1)
  const y1 = Math.min(image.height - 1, y0 + 1)
  const fx = x - x0
  const fy = y - y0

  const read = (px: number, py: number): [number, number, number] => {
    const at = (py * image.width + px) * 4
    return [image.data[at], image.data[at + 1], image.data[at + 2]]
  }

  const a = read(x0, y0)
  const b = read(x1, y0)
  const c = read(x0, y1)
  const d = read(x1, y1)

  const mixTwo = (from: number, to: number, other: number, otherTo: number): number =>
    from * (1 - fx) + to * fx + (other * (1 - fx) + otherTo * fx - (from * (1 - fx) + to * fx)) * fy

  return [
    mixTwo(a[0], b[0], c[0], d[0]),
    mixTwo(a[1], b[1], c[1], d[1]),
    mixTwo(a[2], b[2], c[2], d[2]),
  ]
}
