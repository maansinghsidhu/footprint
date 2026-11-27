import { expect, test } from '@playwright/test'

/**
 * The pictures.
 *
 * A screenshot has to be looked at, and a test that says the number is on
 * the screen does not say whether it can be read. These shots are taken of
 * every screen, at the size of a phone and of a desktop.
 */
test.describe('the screens', () => {
  test('the converter', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1100 })
    await page.goto('/')
    await page.getByTestId('size').fill('9')
    await expect(page.getByTestId('result')).toBeVisible()
    await page.screenshot({ path: 'e2e/screenshots/01-convert-men.png', fullPage: true })

    await page.getByTestId('category-kids').click()
    await page.getByTestId('size').fill('5Y')
    await page.screenshot({ path: 'e2e/screenshots/02-convert-children.png', fullPage: true })

    await page.getByTestId('category-women').click()
    await page.getByTestId('mode-foot').click()
    await page.getByTestId('foot').fill('24.5')
    await page.screenshot({ path: 'e2e/screenshots/03-convert-foot.png', fullPage: true })
  })

  test('the other screens', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1100 })
    await page.goto('/')

    await page.getByTestId('nav-measure').click()
    await page.screenshot({ path: 'e2e/screenshots/04-measure.png', fullPage: true })

    await page.getByTestId('nav-charts').click()
    await page.screenshot({ path: 'e2e/screenshots/05-charts.png', fullPage: true })

    await page.getByTestId('nav-help').click()
    await page.screenshot({ path: 'e2e/screenshots/06-help.png', fullPage: true })

    await page.getByTestId('nav-account').click()
    await page.screenshot({ path: 'e2e/screenshots/07-account.png', fullPage: true })
  })

  test('on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 412, height: 915 })
    await page.goto('/')
    await page.getByTestId('size').fill('9')
    await page.screenshot({ path: 'e2e/screenshots/08-phone.png', fullPage: true })
  })
})
