/**
 * The marks on the printed sheet.
 *
 * Four black squares, at known places on an A4 sheet of paper. They are
 * easy to find in a photograph, and because their positions are known to
 * the millimetre they give both the scale and the angle of the camera.
 *
 * The sheet itself is made in `lib/sheet.ts`; this is the geometry that
 * both the sheet and the measuring have to agree on.
 */

/** The size of the sheet of paper, in millimetres. */
export const SHEET_SIZE_MM = { width: 210, height: 297 }

/** The size of the black marks, in millimetres. */
export const MARK_MM = 12

/** Where the inner corner of each mark is, in millimetres from the corner of the paper. */
export const MARKS_MM = [
  { x: 20, y: 20 },
  { x: 190, y: 20 },
  { x: 190, y: 277 },
  { x: 20, y: 277 },
]

/**
 * The size of the rectangle the marks make, in millimetres.
 *
 * This is the size the reference is measured against, so it has to be the
 * distance between the inner corners of the marks.
 */
export const MARKS_SPAN_MM = {
  width: Math.abs(MARKS_MM[2].x - MARKS_MM[0].x),
  height: Math.abs(MARKS_MM[2].y - MARKS_MM[0].y),
}

/**
 * The same rectangle, the long side first.
 *
 * The detection finds the rectangle by its long side, so this is the shape
 * the reference has to be given in.
 */
export const MARKS_REFERENCE_MM = {
  width: Math.max(MARKS_SPAN_MM.width, MARKS_SPAN_MM.height),
  height: Math.min(MARKS_SPAN_MM.width, MARKS_SPAN_MM.height),
}
