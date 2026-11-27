/**
 * Pixels.
 *
 * The measuring needs a handful of things from a picture: how bright each
 * pixel is, where the edges are, and how far each pixel is from the colour
 * of the paper. None of it is clever and all of it is here.
 */
import type { PixelImage, Point } from './types'

/** Make a picture of one colour. Used by the tests. */
export function solidImage(width: number, height: number, rgb: [number, number, number]): PixelImage {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let i = 0; i < width * height; i += 1) {
    data[i * 4] = rgb[0]
    data[i * 4 + 1] = rgb[1]
    data[i * 4 + 2] = rgb[2]
    data[i * 4 + 3] = 255
  }
  return { width, height, data }
}

/**
 * The brightness of each pixel.
 *
 * The usual weights for the eye, which are close enough and cost nothing.
 */
export function grey(image: PixelImage): Float32Array {
  const { width, height, data } = image
  const out = new Float32Array(width * height)
  for (let i = 0; i < out.length; i += 1) {
    const at = i * 4
    out[i] = 0.299 * data[at] + 0.587 * data[at + 1] + 0.114 * data[at + 2]
  }
  return out
}

/**
 * A blur, so that a single bright pixel does not decide anything.
 *
 * A box blur, done twice, which is close enough to a Gaussian for the
 * purpose and a great deal quicker.
 */
export function blur(source: Float32Array, width: number, height: number, radius: number): Float32Array {
  if (radius < 1) return source
  const pass = boxBlur(source, width, height, radius)
  return boxBlur(pass, width, height, radius)
}

function boxBlur(
  source: Float32Array,
  width: number,
  height: number,
  radius: number,
): Float32Array {
  const horizontal = new Float32Array(source.length)
  for (let y = 0; y < height; y += 1) {
    let sum = 0
    const row = y * width
    for (let x = -radius; x <= radius; x += 1) {
      sum += source[row + Math.min(width - 1, Math.max(0, x))]
    }
    for (let x = 0; x < width; x += 1) {
      horizontal[row + x] = sum / (radius * 2 + 1)
      const leaving = source[row + Math.min(width - 1, Math.max(0, x - radius))]
      const entering = source[row + Math.min(width - 1, x + radius + 1)]
      sum += entering - leaving
    }
  }

  const out = new Float32Array(source.length)
  for (let x = 0; x < width; x += 1) {
    let sum = 0
    for (let y = -radius; y <= radius; y += 1) {
      sum += horizontal[Math.min(height - 1, Math.max(0, y)) * width + x]
    }
    for (let y = 0; y < height; y += 1) {
      out[y * width + x] = sum / (radius * 2 + 1)
      const leaving = horizontal[Math.min(height - 1, Math.max(0, y - radius)) * width + x]
      const entering = horizontal[Math.min(height - 1, y + radius + 1) * width + x]
      sum += entering - leaving
    }
  }
  return out
}

/** How much the brightness changes from one pixel to the next. */
export interface Edges {
  /** The size of the change. */
  magnitude: Float32Array
  /** The change across, and the change down. */
  across: Float32Array
  down: Float32Array
}

/** The edges in a picture of brightness. */
export function sobel(source: Float32Array, width: number, height: number): Edges {
  const magnitude = new Float32Array(source.length)
  const across = new Float32Array(source.length)
  const down = new Float32Array(source.length)

  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const at = y * width + x
      const gx =
        -source[at - width - 1] +
        source[at - width + 1] -
        2 * source[at - 1] +
        2 * source[at + 1] -
        source[at + width - 1] +
        source[at + width + 1]
      const gy =
        -source[at - width - 1] -
        2 * source[at - width] -
        source[at - width + 1] +
        source[at + width - 1] +
        2 * source[at + width] +
        source[at + width + 1]
      across[at] = gx
      down[at] = gy
      magnitude[at] = Math.hypot(gx, gy)
    }
  }

  return { magnitude, across, down }
}

/**
 * The level that splits a picture of brightness in two.
 *
 * Otsu's method: the level that makes the two halves as different from
 * each other as they can be.
 */
export function otsu(source: Float32Array): number {
  const histogram = new Float64Array(256)
  for (let i = 0; i < source.length; i += 1) {
    const bin = Math.min(255, Math.max(0, Math.round(source[i])))
    histogram[bin] += 1
  }

  const total = source.length
  let sum = 0
  for (let i = 0; i < 256; i += 1) sum += i * histogram[i]

  let sumBackground = 0
  let weightBackground = 0
  let best = 0
  let bestVariance = -1

  for (let threshold = 0; threshold < 256; threshold += 1) {
    weightBackground += histogram[threshold]
    if (weightBackground === 0) continue
    const weightForeground = total - weightBackground
    if (weightForeground === 0) break

    sumBackground += threshold * histogram[threshold]
    const meanBackground = sumBackground / weightBackground
    const meanForeground = (sum - sumBackground) / weightForeground
    const variance = weightBackground * weightForeground * (meanBackground - meanForeground) ** 2

    if (variance > bestVariance) {
      bestVariance = variance
      best = threshold
    }
  }

  return best
}

/**
 * How far each pixel is from a colour, in a way that ignores brightness.
 *
 * The foot's shadow on the paper is the same colour as the foot but
 * darker. Comparing colours by their brightness would put the shadow in
 * with the foot, which is wrong. So the comparison is made on the blue
 * and red channels against the green, which is where colour lives.
 */
export function chromaDistance(image: PixelImage, colour: [number, number, number]): Float32Array {
  const { width, height, data } = image
  const out = new Float32Array(width * height)
  const target = chroma(colour)

  for (let i = 0; i < out.length; i += 1) {
    const at = i * 4
    const pixel = chroma([data[at], data[at + 1], data[at + 2]])
    out[i] = Math.hypot(pixel[0] - target[0], pixel[1] - target[1])
  }

  return out
}

/**
 * The colour of a pixel, without the brightness.
 *
 * Two numbers: how much blue against green, and how much red against
 * green. White, grey and black all come out as zero, which is the point.
 */
export function chroma(rgb: [number, number, number]): [number, number] {
  const green = rgb[1] || 1
  return [(rgb[2] - green) / green, (rgb[0] - green) / green]
}

/**
 * The average colour of the pixels in a box.
 *
 * The paper's colour is learned from the picture itself, because the paper
 * in the photograph is never the colour the paper is.
 */
export function averageColour(
  image: PixelImage,
  left: number,
  top: number,
  right: number,
  bottom: number,
): [number, number, number] {
  let red = 0
  let green = 0
  let blue = 0
  let count = 0

  const x0 = Math.max(0, Math.floor(left))
  const y0 = Math.max(0, Math.floor(top))
  const x1 = Math.min(image.width, Math.ceil(right))
  const y1 = Math.min(image.height, Math.ceil(bottom))

  for (let y = y0; y < y1; y += 1) {
    for (let x = x0; x < x1; x += 1) {
      const at = (y * image.width + x) * 4
      red += image.data[at]
      green += image.data[at + 1]
      blue += image.data[at + 2]
      count += 1
    }
  }

  if (count === 0) return [255, 255, 255]
  return [red / count, green / count, blue / count]
}

/** The pixel at a point, or transparent grey if it is off the picture. */
export function pixelAt(image: PixelImage, point: Point): [number, number, number] {
  const x = Math.round(point.x)
  const y = Math.round(point.y)
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) return [0, 0, 0]
  const at = (y * image.width + x) * 4
  return [image.data[at], image.data[at + 1], image.data[at + 2]]
}
