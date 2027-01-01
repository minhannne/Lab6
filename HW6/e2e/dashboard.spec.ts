import { expect, test } from '@playwright/test'

test('shows the sample losing streak and standings', async ({ page }) => {
  await page.goto('/')

  await expect(page.getByRole('heading', { name: 'Man Dan FC' })).toBeVisible()
  await expect(page.getByText('Dữ liệu minh họa')).toBeVisible()
  await expect(page.getByText('3 trận liên tiếp')).toBeVisible()
  await expect(page.getByText('Đang đứng áp chót')).toBeVisible()

  const results = page.getByRole('list', { name: '' }).getByRole('listitem')
  await expect(results).toHaveCount(5)
  await expect(results.nth(1)).toContainText('Hòa')
  for (let index = 2; index < 5; index++) {
    await expect(results.nth(index)).toContainText('Thua')
  }

  const row = page.getByRole('row', { name: /Man Dan FC/ })
  await expect(row).toContainText('4')
})

test('shows the dashboard on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Man Dan FC' })).toBeVisible()
  await expect(page.getByText('3 trận liên tiếp')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Bảng xếp hạng' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
})

test('a draw breaks the losing streak', async ({ page }) => {
  await page.route('**/src/lib/sampleResults.ts*', route => route.fulfill({
    contentType: 'application/javascript',
    body: "export const sampleResults = ['L', 'L', 'D', 'L']",
  }))
  await page.goto('/')
  await expect(page.getByText('1 trận liên tiếp')).toBeVisible()
  await expect(page.getByRole('listitem').last()).toContainText('Thua')
})

test('a win in the latest match resets the losing streak', async ({ page }) => {
  await page.route('**/src/lib/sampleResults.ts*', route => route.fulfill({
    contentType: 'application/javascript',
    body: "export const sampleResults = ['L', 'L', 'W']",
  }))
  await page.goto('/')
  await expect(page.getByText('0 trận liên tiếp')).toBeVisible()
  await expect(page.getByRole('listitem').last()).toContainText('Thắng')
})

test('no matches shows a zero losing streak', async ({ page }) => {
  await page.route('**/src/lib/sampleResults.ts*', route => route.fulfill({
    contentType: 'application/javascript',
    body: 'export const sampleResults = []',
  }))
  await page.goto('/')
  await expect(page.getByText('0 trận liên tiếp')).toBeVisible()
  await expect(page.getByRole('listitem')).toHaveCount(0)
})
