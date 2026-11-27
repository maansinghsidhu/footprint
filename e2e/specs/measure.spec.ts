import { expect, test } from '@playwright/test'

/**
 * A photograph of a foot, drawn in the browser.
 *
 * The picture is made in the page, turned into a JPEG, and handed to the
 * file input as if the camera had made it. That way the whole way through
 * the app is tested: the picture is read, the card is found, the foot is
 * found, and the answer comes out.
 */
async function photographOfAFoot(page: import('@playwright/test').Page): Promise<Buffer> {
  const dataUrl = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1088
    canvas.height = 1376
    const context = canvas.getContext('2d')!

    // The floor.
    context.fillStyle = 'rgb(118,110,98)'
    context.fillRect(0, 0, canvas.width, canvas.height)

    // The paper.
    context.fillStyle = 'rgb(238,236,230)'
    context.fillRect(64, 100, 960, 1180)

    // The foot: long, narrow, with a rounded heel.
    context.fillStyle = 'rgb(206,162,132)'
    context.beginPath()
    context.ellipse(457, 715, 154, 432, 0, 0, Math.PI * 2)
    context.fill()
    context.beginPath()
    context.ellipse(430, 1120, 110, 120, 0, 0, Math.PI * 2)
    context.fill()

    // The bank card, turned a little.
    context.save()
    context.translate(816, 908)
    context.rotate(-0.22)
    context.fillStyle = 'rgb(58,92,158)'
    context.fillRect(-137, -86, 274, 172)
    context.restore()

    return canvas.toDataURL('image/jpeg', 0.9)
  })

  return Buffer.from(dataUrl.split(',')[1], 'base64')
}

test.describe('measuring a foot', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    // The navigation is at the top on a desktop and at the bottom on a
    // phone, so the button is whichever one can be seen.
    await page.getByTestId(/nav(-mobile)?-measure/).locator('visible=true').click()
    await expect(page.getByText('Set the foot up')).toBeVisible()
  })

  test('measures a photograph and offers the answer', async ({ page }) => {
    const photo = await photographOfAFoot(page)
    await page.getByTestId('camera').setInputFiles({
      name: 'foot.jpg',
      mimeType: 'image/jpeg',
      buffer: photo,
    })

    // The marks are on the picture, and the length is on the screen.
    await expect(page.getByTestId('handle-heel')).toBeVisible()
    await expect(page.getByTestId('handle-toe')).toBeVisible()
    await expect(page.getByTestId('use-measurement')).toBeEnabled()

    // The foot in the picture is 30.1 centimetres, so the answer is near that.
    const length = await page.getByTestId('measure-length').innerText()
    const centimetres = Number(length.match(/([\d.]+) cm/)?.[1] ?? '0')
    expect(centimetres).toBeGreaterThan(28)
    expect(centimetres).toBeLessThan(32)
  })

  test('takes the measurement to the converter', async ({ page }) => {
    const photo = await photographOfAFoot(page)
    await page.getByTestId('camera').setInputFiles({
      name: 'foot.jpg',
      mimeType: 'image/jpeg',
      buffer: photo,
    })
    await expect(page.getByTestId('use-measurement')).toBeEnabled()
    await page.getByTestId('use-measurement').click()

    // The converter now has the length of the foot.
    await expect(page.getByTestId('result')).toBeVisible()
    await expect(page.getByTestId('out-us')).not.toHaveText('')
  })

  test('takes a length by hand', async ({ page }) => {
    await page.getByTestId('byhand').fill('27')
    await page.getByTestId('byhand').blur()

    await expect(page.getByTestId('result')).toBeVisible()
    await expect(page.getByTestId('out-eu')).toHaveText('42.5')
  })

  test('offers the calibration sheet', async ({ page }) => {
    await expect(page.getByTestId('print-sheet')).toBeVisible()
    const download = page.waitForEvent('download')
    await page.getByTestId('print-sheet').click()
    const file = await download
    expect(file.suggestedFilename()).toContain('calibration-sheet')
  })
})
