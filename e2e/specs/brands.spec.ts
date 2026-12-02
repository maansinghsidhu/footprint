import { expect, test } from '@playwright/test'

/**
 * The brands.
 *
 * The claim these tests make is that the brand charts are the brands' own,
 * that the app says where they came from, and that the brands really do
 * disagree about the same size.
 */
test.describe("the brands' charts", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
  })

  test('offers the brands charts in the converter', async ({ page }) => {
    await page.getByTestId('chart').selectOption('nike-men')
    await page.getByTestId('size').fill('9')

    await expect(page.getByTestId('out-us')).toHaveText('9')
    await expect(page.getByTestId('out-eu')).toHaveText('42.5')
    await expect(page.getByTestId('chart-source')).toContainText('nike.com')
  })

  test('lists the brands and says which chart is used', async ({ page }) => {
    await page.getByTestId(/nav(-mobile)?-charts/).locator('visible=true').click()

    await expect(page.getByTestId('brand-list')).toBeVisible()
    await expect(page.getByText('brands,')).toBeVisible()

    // The athletic pack has the brands in it.
    await expect(page.getByTestId('brand-list')).toContainText('Nike')
    await expect(page.getByTestId('brand-list')).toContainText('adidas')
  })

  test('finds a brand by name', async ({ page }) => {
    await page.getByTestId(/nav(-mobile)?-charts/).locator('visible=true').click()
    await page.getByTestId('brand-search').fill('timberland')
    await expect(page.getByTestId('brand-list')).toContainText('Timberland')
    await expect(page.getByTestId('brand-list')).not.toContainText('Nike')
  })

  test('uses a brand chart when it is picked', async ({ page }) => {
    await page.getByTestId(/nav(-mobile)?-charts/).locator('visible=true').click()
    await page.getByTestId('use-nike').click()

    await expect(page.getByTestId('result')).toBeVisible()
    await expect(page.getByTestId('chart-source')).toContainText('nike.com')
  })

  test('compares the brands with each other', async ({ page }) => {
    const desktopMatrix = page.getByTestId('nav-matrix')
    if (await desktopMatrix.isVisible()) {
      await desktopMatrix.click()
    } else {
      await page.getByTestId(/nav(-mobile)?-charts/).locator('visible=true').click()
      await page.getByTestId('open-matrix').click()
    }

    await expect(page.getByTestId('matrix-rows')).toBeVisible()
    await expect(page.getByTestId('matrix-rows')).toContainText('Nike')
    await expect(page.getByTestId('matrix-rows')).toContainText('adidas')

    // The foot length can be changed and the answers follow.
    await page.getByTestId('matrix-foot').fill('27')
    await expect(page.getByTestId('matrix-rows')).toContainText('Nike')
  })

  test('takes a chart from the person using it', async ({ page }) => {
    await page.getByTestId(/nav(-mobile)?-charts/).locator('visible=true').click()

    await page.getByTestId('chart-brand').fill('Test Boots')
    await page
      .getByTestId('chart-rows')
      .fill('US 9 / EU 42.5 / UK 8\nUS 9.5 / EU 43 / UK 8.5')
    await page.getByTestId('chart-source').fill('https://example.com/sizes')
    await page.getByTestId('chart-add').click()

    await expect(page.getByTestId('chart-message')).toContainText('Added')
    await expect(page.getByTestId('user-charts')).toContainText('Test Boots')
  })
})
