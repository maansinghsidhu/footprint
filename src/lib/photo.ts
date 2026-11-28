/**
 * Reading a photograph.
 *
 * The camera on a phone gives a picture of several megapixels, which is more
 * than the measuring needs and more than a phone wants to hold in memory.
 * So the picture is turned round the right way, made smaller, and read into
 * a plain buffer of pixels.
 */
import type { PixelImage } from '@/vision/types'

/** The longest edge of the picture the measuring keeps. */
const MAX_EDGE = 1400

/** A photograph, and the picture of it. */
export interface Photo {
  /** The picture to measure, smaller than the one that was taken. */
  pixels: PixelImage
  /** The picture to show, as a data address. */
  dataUrl: string
  /** How wide the picture is. */
  width: number
  /** How tall the picture is. */
  height: number
}

/**
 * Read a photograph into a buffer of pixels.
 *
 * The camera app on a phone hands back a picture with a note saying which
 * way up it should be, and the note is ignored unless it is asked for, so
 * it is asked for here. Otherwise a portrait photograph arrives on its side
 * and the foot is measured lying down.
 */
export async function readPhoto(file: File): Promise<Photo> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) {
    bitmap.close()
    throw new Error('This device cannot read the photograph.')
  }

  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const data = context.getImageData(0, 0, width, height)
  const pixels: PixelImage = {
    width,
    height,
    data: new Uint8ClampedArray(data.data.buffer.slice(0)),
  }

  return { pixels, dataUrl: canvas.toDataURL('image/jpeg', 0.85), width, height }
}

/**
 * Make a photograph small enough to keep.
 *
 * A photograph of a shoe's label is proof of what the size was, and it is
 * kept with the person it belongs to. The phone takes a picture of several
 * megapixels, which is far more than a document can hold, so the picture
 * is made smaller first: six hundred and forty pixels on the long edge,
 * and a JPEG at a quality where the numbers are still readable.
 */
export async function shrinkPhoto(
  file: File,
  maxEdge = 640,
  quality = 0.72,
): Promise<string> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) {
    bitmap.close()
    throw new Error('This device cannot read the photograph.')
  }

  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  return canvas.toDataURL('image/jpeg', quality)
}
