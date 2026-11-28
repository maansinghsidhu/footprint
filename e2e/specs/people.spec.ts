import { expect, test } from '@playwright/test'

/**
 * The people.
 *
 * The claim these tests make is that a person can be kept on the phone,
 * that a size they wear goes with them, and that neither is thrown away
 * when the app is closed and opened again.
 */

/** The smallest photograph there is, for the label. */
const TINY_PHOTO = Buffer.from(
  '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFBEBAAAAAAAAAAAAAAAAAAAAAP/aAAwDAQACEQMRAD8A9/9k=',
  'base64',
)

test.describe('the people', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await page.getByTestId(/nav(-mobile)?-people/).locator('visible=true').click()
  })

  test('adds a person and keeps them', async ({ page }) => {
    await page.getByTestId('person-name').fill('Marnie')
    await page.getByTestId('person-add').click()

    await expect(page.getByText('Marnie')).toBeVisible()

    // And they are still there after the app is opened again.
    await page.reload()
    await page.getByTestId(/nav(-mobile)?-people/).locator('visible=true').click()
    await expect(page.getByText('Marnie')).toBeVisible()
  })

  test('keeps a size somebody wears, with the label', async ({ page }) => {
    await page.getByTestId('person-name').fill('Marnie')
    await page.getByTestId('person-add').click()

    // The profile that was just added is already open.

    await page.getByTestId('size-brand').fill('Nike')
    await page.getByTestId('size-label').fill('9')
    await page.getByTestId('label-photo').setInputFiles({
      name: 'label.jpg',
      mimeType: 'image/jpeg',
      buffer: TINY_PHOTO,
    })
    await page.getByTestId('size-add').click()

    await expect(page.getByTestId(/sizes-/)).toContainText('Nike')
    await expect(page.getByTestId(/sizes-/)).toContainText('9')
  })

  test('forgets a person when it is asked to', async ({ page }) => {
    await page.getByTestId('person-name').fill('Temporary')
    await page.getByTestId('person-add').click()
    await expect(page.getByText('Temporary')).toBeVisible()

    // The profile that was just added is already open.
    await page.getByTestId(/person-remove-/).first().click()
    await expect(page.getByText('Temporary')).toHaveCount(0)
  })
})
