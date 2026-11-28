import { expect, test } from '@playwright/test'

test.describe('converting a size', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await expect(page.getByTestId('result')).toBeVisible()
  })

  test('turns an American size into every system', async ({ page }) => {
    await page.getByTestId('size').fill('9')

    await expect(page.getByTestId('out-us')).toHaveText('9')
    await expect(page.getByTestId('out-uk')).toHaveText('8')
    await expect(page.getByTestId('out-eu')).toHaveText('41')
    await expect(page.getByTestId('out-jp')).toHaveText('26.0')
    await expect(page.getByTestId('out-br')).toHaveText('39')
  })

  test('turns a European size into every system', async ({ page }) => {
    await page.getByTestId('system-eu').click()
    await page.getByTestId('size').fill('42.5')

    await expect(page.getByTestId('out-eu')).toHaveText('42.5')
    await expect(page.getByTestId('out-us')).toHaveText('9.5')
    await expect(page.getByTestId('out-uk')).toHaveText('8.5')
  })

  test('answers for a length of foot', async ({ page }) => {
    await page.getByTestId('mode-foot').click()
    await page.getByTestId('foot').fill('27')

    await expect(page.getByTestId('out-us')).toHaveText('9.5')
    await expect(page.getByTestId('out-eu')).toHaveText('42.5')
    await expect(page.getByTestId('out-foot')).toContainText('26.7')
  })

  test('keeps the children sizes apart', async ({ page }) => {
    await page.getByTestId('category-kids').click()
    await page.getByTestId('chart').selectOption('standard-kids-retail')
    await page.getByTestId('size').fill('5Y')

    await expect(page.getByTestId('out-us')).toHaveText('5Y')
    // A 5Y is a foot of 12.3 cm, which is a European 20.
    await expect(page.getByTestId('out-eu')).toHaveText('20')
  })

  test('keeps the women and men scales apart', async ({ page }) => {
    await page.getByTestId('category-women').click()
    await page.getByTestId('size').fill('9')

    await expect(page.getByTestId('out-us')).toHaveText('9')

    await page.getByTestId('category-men').click()
    await page.getByTestId('size').fill('9')

    await expect(page.getByTestId('out-us')).toHaveText('9')
    await expect(page.getByTestId('out-foot')).not.toHaveText('')
  })

  test('says when a size is not on the chart', async ({ page }) => {
    await page.getByTestId('system-eu').click()
    await page.getByTestId('size').fill('42 2/3')

    await expect(page.getByTestId('notes')).toContainText('nearest')
  })
})

test.describe('moving about', () => {
  /**
   * The navigation is at the top on a desktop and at the bottom on a phone,
   * so the button is whichever one can be seen.
   */
  async function goTo(page: import('@playwright/test').Page, name: string) {
    await page.getByTestId(new RegExp(`nav(-mobile)?-${name}`)).locator('visible=true').click()
  }

  test('goes to the charts and back', async ({ page }) => {
    await page.goto('/')
    await goTo(page, 'charts')
    await expect(page.getByText('The brands', { exact: true })).toBeVisible()

    await goTo(page, 'convert')
    await expect(page.getByTestId('result')).toBeVisible()
  })

  test('shows the account page without an account', async ({ page }) => {
    await page.goto('/')
    await goTo(page, 'account')
    await expect(page.getByTestId('sign-in-google')).toBeVisible()
    await expect(page.getByText('Why there is an account at all')).toBeVisible()
  })

  test('shows the help', async ({ page }) => {
    await page.goto('/')
    await goTo(page, 'help')
    await expect(page.getByText('What the sizes mean')).toBeVisible()
  })
})
