import { describe, expect, it } from 'vitest'
import { findSheetMarks } from '@/vision/detect'
import { measureFoot } from '@/vision/measure'
import { buildCalibrationSheet } from '@/lib/sheet'
import {
  MARKS_MM,
  MARKS_REFERENCE_MM,
  MARKS_SPAN_MM,
  MARK_MM,
  SHEET_SIZE_MM,
} from '@/vision/sheet-marks'
import { blank, fillQuad, fillShape, footShape, rectangle } from '@/vision/synthetic'

describe('the printed sheet', () => {
  it('puts the marks where the code says they are', () => {
    // The four inner corners, in the order the marks go round.
    expect(MARKS_MM).toHaveLength(4)
    expect(MARKS_MM[0]).toEqual({ x: 20, y: 20 })
    expect(MARKS_MM[2]).toEqual({ x: 190, y: 277 })

    // The marks are inside the paper.
    for (const mark of MARKS_MM) {
      expect(mark.x).toBeGreaterThan(MARK_MM)
      expect(mark.y).toBeGreaterThan(MARK_MM)
      expect(mark.x).toBeLessThan(SHEET_SIZE_MM.width - MARK_MM)
      expect(mark.y).toBeLessThan(SHEET_SIZE_MM.height - MARK_MM)
    }

    // And the rectangle they make is the size the measurement is made
    // against.
    expect(MARKS_SPAN_MM.width).toBe(170)
    expect(MARKS_SPAN_MM.height).toBe(257)
    expect(MARKS_REFERENCE_MM).toEqual({ width: 257, height: 170 })
  })

  it('makes a sheet of paper', () => {
    const document = buildCalibrationSheet()
    expect(document.output('arraybuffer').byteLength).toBeGreaterThan(1000)
  })
})

describe('measuring against the printed sheet', () => {
  it('finds the four marks and measures the foot', () => {
    const pixelsPerMm = 3.2
    const width = Math.round(340 * pixelsPerMm)
    const height = Math.round(430 * pixelsPerMm)
    const image = blank(width, height, [118, 110, 98])

    // The sheet of paper, with its four black marks on it. It fills the
    // picture, so there is no floor round the edge to be mistaken for a
    // foot.
    const sheetLeft = 0
    const sheetTop = 0
    fillQuad(
      image,
      rectangle({ x: width / 2, y: height / 2 }, width, height, 0),
      [244, 244, 242],
    )

    for (const mark of MARKS_MM) {
      // The inner corner of the mark is at (x, y), so the square runs away
      // from the middle of the sheet.
      const x = sheetLeft + mark.x * pixelsPerMm
      const y = sheetTop + mark.y * pixelsPerMm
      const toLeft = mark.x < SHEET_SIZE_MM.width / 2
      const toTop = mark.y < SHEET_SIZE_MM.height / 2
      fillQuad(
        image,
        rectangle(
          {
            x: x + (toLeft ? -(MARK_MM * pixelsPerMm) / 2 : (MARK_MM * pixelsPerMm) / 2),
            y: y + (toTop ? -(MARK_MM * pixelsPerMm) / 2 : (MARK_MM * pixelsPerMm) / 2),
          },
          MARK_MM * pixelsPerMm,
          MARK_MM * pixelsPerMm,
          0,
        ),
        [0, 0, 0],
      )
    }

    // And the foot on top of it, clear of the marks.
    const footCentre = { x: width * 0.35, y: height * 0.5 }
    fillShape(
      image,
      footShape(footCentre, 270, 96, pixelsPerMm, 0.05),
      [206, 162, 132],
    )

    const found = findSheetMarks(image)
    expect(found).not.toBeNull()

    const measurement = measureFoot(image, {
      reference: {
        kind: 'sheet',
        quad: found!.quad,
        millimetres: MARKS_REFERENCE_MM,
        score: found!.score,
      },
    })

    expect(measurement).not.toBeNull()
    // The sheet's marks give the scale, and the foot is 270 millimetres.
    expect(Math.abs(measurement!.lengthMm - 270)).toBeLessThan(4)
  })
})
