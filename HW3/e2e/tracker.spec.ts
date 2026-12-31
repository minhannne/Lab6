import { expect, test } from '@playwright/test'

test('updates the losing streak after a draw', async ({ page }) => {
  let latestResult = 'loss'

  await page.route('**/tracker.json', async (route) => {
    await route.fulfill({
      json: {
        results: ['win', 'draw', 'loss', latestResult],
        standings: [
          { club: 'North City', points: 18 },
          { club: 'River United', points: 14 },
          { club: 'Man Dan FC', points: 9 },
          { club: 'East Rovers', points: 7 },
        ],
      },
    })
  })

  await page.goto('/')
  await expect(page.getByText('2 trận', { exact: true })).toBeVisible()

  latestResult = 'draw'
  await expect(page.getByText('0 trận', { exact: true })).toBeVisible({
    timeout: 10_000,
  })
})