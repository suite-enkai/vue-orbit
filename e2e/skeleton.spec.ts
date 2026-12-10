import { test, expect } from '@playwright/test'
import { dashboardData } from '../src/mocks/demo/data.js'

for (const width of [1440, 375]) {
  test(`Demo: skeletons cedem lugar aos dados em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    let release!: () => void
    const pending = new Promise<void>((resolve) => {
      release = resolve
    })
    await page.route('**/demo/dashboard', async (route) => {
      await pending
      await route.fulfill({ json: dashboardData })
    })
    await page.goto('/#/demo')
    await expect(page.getByTestId('vue-orbit-dashboard-page')).toHaveAttribute('aria-busy', 'true')
    const skeleton = page.getByTestId('vue-orbit-dashboard-skeleton')
    await expect(skeleton).toBeVisible()
    await expect(skeleton).toHaveAttribute('aria-hidden', 'true')
    for (const id of ['employees', 'vacancies', 'hires', 'retention']) {
      await expect(page.getByTestId(`vue-orbit-dashboard-skeleton-metric-${id}`)).toBeVisible()
      await expect(page.getByTestId(`vue-orbit-dashboard-metric-${id}`)).toHaveCount(0)
    }
    for (const id of [
      'chart',
      'pipeline',
      'candidates',
      'panel-team',
      'panel-jobs',
      'secondary-agenda',
      'secondary-onboarding',
    ])
      await expect(page.getByTestId(`vue-orbit-dashboard-skeleton-${id}`)).toBeVisible()
    for (const id of ['export', 'department-trigger', 'period-trigger'])
      await expect(page.getByTestId(`vue-orbit-dashboard-${id}`)).toBeDisabled()
    const ids = await page
      .locator('[data-testid]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
    for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
    expect(
      await page.locator('html').evaluate((element) => element.scrollWidth),
    ).toBeLessThanOrEqual(width)
    release()
    await expect(page.getByTestId('vue-orbit-dashboard-metric-employees')).toContainText('262')
    await expect(page.getByTestId('vue-orbit-dashboard-loading')).toHaveCount(0)
    await expect(skeleton).toHaveCount(0)
    await expect(page.getByTestId('vue-orbit-dashboard-page')).toHaveAttribute('aria-busy', 'false')
    for (const id of ['export', 'department-trigger', 'period-trigger'])
      await expect(page.getByTestId(`vue-orbit-dashboard-${id}`)).toBeEnabled()
  })
}
