import { test, expect } from '@playwright/test'
import { dashboardData } from '../src/mocks/demo/data.js'
import { testKey } from '../src/shared/helpers/testKey.js'

for (const reducedMotion of ['no-preference', 'reduce'] as const) {
  test(`Motion: navegação, foco e preferência ${reducedMotion}`, async ({ page }) => {
    await page.setViewportSize({ width: reducedMotion === 'reduce' ? 375 : 1440, height: 900 })
    await page.emulateMedia({ reducedMotion })
    await page.route('**/demo/dashboard', (route) => route.fulfill({ json: dashboardData }))
    await page.goto('/')
    const home = page.getByTestId('vue-orbit-home-page')
    await expect(home).toHaveCSS('opacity', '1')
    const card = page.getByTestId('vue-orbit-home-feature-card-features')
    await card.hover()
    await expect(card).toHaveCSS(
      'transform',
      reducedMotion === 'reduce' ? 'none' : 'matrix(1, 0, 0, 1, 0, -3)',
    )
    await page.getByTestId('vue-orbit-navigation-demo').focus()
    await page.getByTestId('vue-orbit-navigation-demo').press('Enter')
    await expect(page.getByTestId('vue-orbit-dashboard-results')).toHaveCSS('opacity', '1')
    await expect(page.getByTestId('vue-orbit-dashboard-metric-employees')).toContainText('262')
    for (const entry of [
      { route: 'about', root: 'about' },
      { route: 'packages', root: 'packages' },
      { route: 'maintenance', root: 'maintenance' },
    ]) {
      await page.getByTestId(`vue-orbit-navigation-${entry.route}`).click()
      await expect(page.getByTestId(`vue-orbit-navigation-${entry.route}`)).toHaveAttribute(
        'aria-current',
        'page',
      )
      await expect(page.getByTestId(`vue-orbit-navigation-indicator-${entry.route}`)).toHaveCount(1)
      await expect(page.getByTestId(`vue-orbit-${entry.root}-page`)).toHaveCSS('opacity', '1')
      await expect(page.getByTestId(`vue-orbit-${entry.root}-page`)).toHaveCSS('transform', 'none')
    }
    await expect(page.getByTestId('vue-orbit-maintenance-example-motion')).toContainText(
      'useAppMotion',
    )
    await page.getByTestId('vue-orbit-navigation-packages').click()
    await page.getByTestId('vue-orbit-packages-package-toggle-design').press('Enter')
    await expect(
      page.getByTestId(`vue-orbit-packages-package-name-design-${testKey('motion-v')}`),
    ).toHaveText('motion-v')
    const ids = await page
      .locator('[data-testid]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
  })
}
