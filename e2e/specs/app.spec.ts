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
    await page.getByTestId('open-auth').click()

    await expect(page.getByTestId('sign-in-google')).toBeVisible()
    await expect(page.getByTestId('email')).toBeVisible()
    await expect(page.getByTestId('password')).toBeVisible()
    await expect(page.getByTestId('toggle-password')).toBeVisible()
    await expect(page.getByTestId('forgot-password')).toBeVisible()
    await expect(page.getByTestId('continue-offline')).toBeVisible()
  })

  test('shows the help', async ({ page }) => {
    await page.goto('/')
    await goTo(page, 'help')
    await expect(page.getByText('What the sizes mean')).toBeVisible()
  })

  test('can preview free vs pro locally on the account screen', async ({ page }) => {
    await page.goto('/')
    await goTo(page, 'account')
    await page.getByTestId('developer-preview-section').locator('summary').click()
    await page.getByTestId('tier-preview-free').click()
    await expect(page.getByText('Free Plan').first()).toBeVisible()

    // Core converter and on-device Measure stay open; Compare/People/Custom charts gate cleanly.
    const desktopMatrix = page.getByTestId('nav-matrix')
    if (await desktopMatrix.isVisible()) {
      await desktopMatrix.click()
    } else {
      await goTo(page, 'charts')
      await page.getByTestId('open-matrix').click()
    }
    await expect(page.getByTestId('upgrade-matrix')).toBeVisible()

    await goTo(page, 'people')
    await expect(page.getByTestId('person-add')).toBeDisabled()
    await expect(page.getByTestId('upgrade-people')).toBeVisible()

    await goTo(page, 'charts')
    await expect(page.getByTestId('upgrade-custom-charts')).toBeVisible()

    // Upgrade via the Subscription page and verify custom charts unlock again.
    await page.getByTestId('upgrade-custom-charts').click()
    await page.getByTestId('upgrade-pro').click()
    await expect(page.getByTestId('subscription-status')).toBeVisible()

    await goTo(page, 'charts')
    await expect(page.getByTestId('chart-add')).toBeVisible()
  })

  test('toggles theme, opens privacy policy modal, and shows subscription comparison', async ({
    page,
  }) => {
    await page.goto('/')
    await goTo(page, 'account')

    await page.getByTestId('pref-theme-dark').click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    await page.getByTestId('open-privacy').click()
    await expect(page.getByTestId('legal-modal')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible()
    await page.getByTestId('legal-modal-close').click()
    await expect(page.getByTestId('legal-modal')).toHaveCount(0)

    await page.getByTestId('open-subscription').click()
    await expect(page.getByTestId('plan-monthly')).toContainText('Monthly')
    await expect(page.getByTestId('plan-yearly')).toContainText('Annual')
    await expect(page.getByTestId('plan-lifetime')).toContainText('Lifetime')
    await expect(page.getByTestId('restore-purchases')).toContainText('Restore Purchases')
  })
})
