import { jsPDF } from 'jspdf'
import {
  MARKS_MM,
  MARK_MM,
  SHEET_SIZE_MM,
} from '@/vision/sheet-marks'

/**
 * The printed sheet.
 *
 * A sheet of paper with a grid on it, a line to put the heel against, and
 * four black marks in the corners. The marks are the point of it: they are
 * easy to find in a photograph, and because their positions are known to
 * the millimetre they give both the scale and the angle of the camera.
 *
 * The grid is there for the other way of measuring: stand on the sheet,
 * mark where the longest toe ends, and read the grid.
 */

/**
 * Make the sheet.
 *
 * The marks are drawn last, over everything, so that nothing is printed on
 * top of them.
 */
export function buildCalibrationSheet(): jsPDF {
  const document = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
  const { width, height } = SHEET_SIZE_MM

  // The grid, every ten millimetres, and a heavier line every fifty.
  document.setDrawColor(210)
  document.setLineWidth(0.2)
  for (let x = 0; x <= width; x += 10) {
    document.line(x, 0, x, height)
  }
  for (let y = 0; y <= height; y += 10) {
    document.line(0, y, width, y)
  }

  document.setDrawColor(120)
  document.setLineWidth(0.5)
  for (let x = 0; x <= width; x += 50) {
    document.line(x, 0, x, height)
  }
  for (let y = 0; y <= height; y += 50) {
    document.line(0, y, width, y)
  }

  // The scale along the side, so that the grid can be read without a ruler.
  document.setFontSize(7)
  document.setTextColor(90)
  for (let y = 100; y <= 260; y += 10) {
    document.text(String(y), 3, y + 1)
  }

  // The line the heel goes against.
  document.setDrawColor(20)
  document.setLineWidth(1.2)
  document.line(30, 60, 180, 60)
  document.setFontSize(11)
  document.setTextColor(20)
  document.text('Put the heel against this line', 34, 56)

  // The instructions.
  document.setFontSize(9)
  document.setTextColor(60)
  document.text(
    'Stand on this sheet with your heel against the line above, and with your weight on the foot.',
    30,
    76,
  )
  document.text('Mark where your longest toe ends, and read the number on the grid.', 30, 82)
  document.text('For the camera, put a bank card on the sheet next to your foot.', 30, 88)
  document.text('A foot is longer when you stand on it than when you sit down.', 30, 94)

  // The four black marks, with the inner corner of each one where the
  // marks in the code say it is.
  document.setFillColor(0, 0, 0)
  for (const mark of MARKS_MM) {
    document.rect(
      mark.x - (mark.x < width / 2 ? MARK_MM : 0),
      mark.y - (mark.y < height / 2 ? MARK_MM : 0),
      MARK_MM,
      MARK_MM,
      'F',
    )
  }

  return document
}

/** The sheet as a blob, so that it can be downloaded or opened. */
export function calibrationSheetBlob(): Blob {
  return buildCalibrationSheet().output('blob')
}

/** The sheet as a data address, for the tests and for the preview. */
export function calibrationSheetDataUrl(): string {
  return buildCalibrationSheet().output('datauristring')
}
