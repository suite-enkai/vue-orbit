import { test, expect, type Page } from '@playwright/test'
import { dashboardData } from '../../../src/mocks/demo/data.js'
async function audit(page: Page) {
  const ids = await page
    .locator('[data-testid]')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
  expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
  expect(new Set(ids).size).toBe(ids.length)
  for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
}

test.beforeEach(async ({ page }) => {
  await page.route('**/demo/dashboard', (route) => route.fulfill({ json: dashboardData }))
  await page.goto('/#/demo')
})

test('Dashboard após Business: período, busca, gráficos e painéis acessíveis', async ({ page }) => {
  await expect(page.getByTestId('vue-orbit-demo-tab-list').getByRole('tab')).toHaveText([
    'Business',
    'Dashboard',
    'Games',
    'Cinema',
  ])
  await page.getByTestId('vue-orbit-demo-tab-business').focus()
  await page.getByTestId('vue-orbit-demo-tab-business').press('ArrowRight')
  await expect(page.getByTestId('vue-orbit-demo-tab-dashboard')).toBeFocused()
  await expect(page.getByTestId('vue-orbit-crm-metric-leads')).toContainText('129')
  await expect(page.getByTestId('vue-orbit-dashboard-page')).toHaveCount(0)
  await expect(page.getByTestId('vue-orbit-crm-period')).toHaveRole('combobox')
  await page.getByTestId('vue-orbit-crm-period').press('Enter')
  await expect(page.getByTestId('vue-orbit-crm-period-menu')).toHaveRole('listbox')
  await audit(page)
  await page.getByTestId('vue-orbit-crm-period-option-week').press('Enter')
  await expect(page.getByTestId('vue-orbit-crm-period-menu')).toHaveCount(0)
  await expect(page.getByTestId('vue-orbit-crm-period')).toBeFocused()
  await expect(page.getByTestId('vue-orbit-crm-metric-leads')).toContainText('38')
  await expect(page.getByTestId('vue-orbit-crm-revenue-total')).toContainText(/8\.640/)
  await page.getByTestId('vue-orbit-crm-revenue-overview-date-2026-03-15').click()
  await expect(page.getByTestId('vue-orbit-crm-revenue-overview-value')).toContainText(/8\.640/)
  await page.getByTestId('vue-orbit-crm-search').fill('norte')
  await expect(page.getByTestId('vue-orbit-crm-contact-count')).toHaveText('1 contato')
  await expect(page.getByTestId('vue-orbit-crm-contact-bruno')).toBeVisible()
  await page.getByTestId('vue-orbit-crm-search').fill('sem resultado')
  await expect(page.getByTestId('vue-orbit-crm-contacts-empty')).toBeVisible()
  await page.getByTestId('vue-orbit-crm-search-clear').click()
  await page.getByTestId('vue-orbit-crm-nav-contacts').press('Enter')
  await expect(page.getByTestId('vue-orbit-crm-dialog')).toHaveRole('dialog')
  await audit(page)
  await page.getByTestId('vue-orbit-crm-dialog').press('Escape')
  await expect(page.getByTestId('vue-orbit-crm-nav-contacts')).toBeFocused()
  await page.getByTestId('vue-orbit-crm-settings').click()
  await page.getByTestId('vue-orbit-crm-show-target').check()
  await page.getByTestId('vue-orbit-crm-dialog-close').click()
  await expect(page.getByTestId('vue-orbit-crm-revenue-overview-target')).toHaveCount(1)
  await page.getByTestId('vue-orbit-crm-lead-tab-status').focus()
  await page.getByTestId('vue-orbit-crm-lead-tab-status').press('ArrowRight')
  await expect(page.getByTestId('vue-orbit-crm-group-sources-organic')).toContainText('54')
  await page.getByTestId('vue-orbit-crm-lead-tab-sources').press('ArrowRight')
  await expect(page.getByTestId('vue-orbit-crm-group-qualification-hot')).toContainText('48')
  for (const id of ['enterprise', 'smb', 'startup'])
    await page.getByTestId(`vue-orbit-crm-retention-overview-toggle-${id}`).click()
  await expect(page.getByTestId('vue-orbit-crm-retention-overview-empty')).toBeVisible()
  await page.getByTestId('vue-orbit-crm-retention-overview-toggle-enterprise').click()
  await expect(
    page.getByTestId('vue-orbit-crm-retention-overview-bar-2026-01-enterprise'),
  ).toHaveCount(1)
  await audit(page)
})

test('Dashboard: temas semânticos, responsividade e movimento reduzido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 1100 })
  await page.getByTestId('vue-orbit-demo-tab-dashboard').click()
  await page.getByTestId('vue-orbit-preferences-header-theme-trigger').click()
  await page.getByTestId('vue-orbit-preferences-header-theme-light').click()
  await expect(page.getByTestId('vue-orbit-preferences-header-theme-menu')).toBeHidden()
  await page.getByTestId('vue-orbit-crm-period').click()
  await expect(page.getByTestId('vue-orbit-crm-period-menu')).toBeVisible()
  await audit(page)
  await page.getByTestId('vue-orbit-crm-period-menu').screenshot({
    path: `test-results/dashboard-select-${test.info().project.name}-light.png`,
    animations: 'disabled',
  })
  await page.getByTestId('vue-orbit-crm-period-option-month').press('Escape')
  await expect(page.getByTestId('vue-orbit-crm-period-menu')).toHaveCount(0)
  await expect(page.getByTestId('vue-orbit-crm-page')).toHaveCSS('opacity', '1')
  const light = await page
    .getByTestId('vue-orbit-crm-page')
    .evaluate((element) => element.ownerDocument.defaultView!.getComputedStyle(element).color)
  await page.locator('html').evaluate((element) => {
    element.scrollTop = 0
  })
  await page.screenshot({
    path: `test-results/dashboard-${test.info().project.name}-light.png`,
    fullPage: true,
    animations: 'disabled',
  })
  await page.getByTestId('vue-orbit-preferences-header-theme-trigger').click()
  await page.getByTestId('vue-orbit-preferences-header-theme-dark').click()
  await expect(page.getByTestId('vue-orbit-preferences-header-theme-menu')).toBeHidden()
  await page.getByTestId('vue-orbit-crm-period').click()
  await expect(page.getByTestId('vue-orbit-crm-period-menu')).toBeVisible()
  await audit(page)
  await page.getByTestId('vue-orbit-crm-period-menu').screenshot({
    path: `test-results/dashboard-select-${test.info().project.name}-dark.png`,
    animations: 'disabled',
  })
  await page.getByTestId('vue-orbit-crm-period-option-month').press('Escape')
  await expect(page.getByTestId('vue-orbit-crm-period-menu')).toHaveCount(0)
  await expect(page.locator('html')).toHaveClass(/dark/)
  const dark = await page
    .getByTestId('vue-orbit-crm-page')
    .evaluate((element) => element.ownerDocument.defaultView!.getComputedStyle(element).color)
  expect(dark).not.toBe(light)
  await page.locator('html').evaluate((element) => {
    element.scrollTop = 0
  })
  await page.screenshot({
    path: `test-results/dashboard-${test.info().project.name}-dark.png`,
    fullPage: true,
    animations: 'disabled',
  })
  await page.setViewportSize({ width: 320, height: 844 })
  for (const action of ['overview', 'contacts', 'deals', 'calendar', 'analytics', 'workflows']) {
    expect(
      await page
        .getByTestId(`vue-orbit-crm-nav-${action}`)
        .evaluate((element) => element.scrollWidth <= element.clientWidth),
    ).toBe(true)
  }
  expect(await page.locator('html').evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(
    320,
  )
  await page.getByTestId('vue-orbit-crm-nav-analytics').click()
  await expect(page.getByTestId('vue-orbit-crm-retention-region')).toBeFocused()
  await page.getByTestId('vue-orbit-crm-nav-overview').click()
  await expect(page.getByTestId('vue-orbit-crm-title')).toBeFocused()
  await audit(page)
  await page.locator('html').evaluate((element) => {
    element.scrollTop = 0
  })
  await page.screenshot({
    path: `test-results/dashboard-${test.info().project.name}-mobile.png`,
    fullPage: true,
    animations: 'disabled',
  })
})

for (const [locale, label] of [
  ['en', 'Search contacts…'],
  ['es', 'Buscar contactos…'],
]) {
  test(`Dashboard: tradução em ${locale}`, async ({ page }) => {
    await page.getByTestId('vue-orbit-demo-tab-dashboard').click()
    await page.getByTestId('vue-orbit-preferences-header-language-trigger').click()
    await page.getByTestId(`vue-orbit-preferences-header-language-${locale}`).click()
    await expect(page.getByTestId('vue-orbit-preferences-header-language-menu')).toBeHidden()
    await expect(page.getByTestId('vue-orbit-crm-search')).toHaveAccessibleName(label!)
    await page.getByTestId('vue-orbit-crm-search').fill('Aurora')
    await expect(page.getByTestId('vue-orbit-crm-contact-ana')).toBeVisible()
    await audit(page)
  })
}

test('Dashboard: legenda acompanha o índice e permanece dentro do gráfico', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.getByTestId('vue-orbit-demo-tab-dashboard').click()
  const value = page.getByTestId('vue-orbit-crm-revenue-overview-value')
  const plot = page.getByTestId('vue-orbit-crm-revenue-overview-plot')
  const point = page.getByTestId('vue-orbit-crm-revenue-overview-point')
  await page.getByTestId('vue-orbit-crm-revenue-overview-date-2026-02-14').click()
  const first = (await value.boundingBox())!
  await page.getByTestId('vue-orbit-crm-revenue-overview-date-2026-03-01').click()
  await expect(value).toContainText('1 de mar.')
  const middle = (await value.boundingBox())!
  const cursor = (await point.boundingBox())!
  await page.getByTestId('vue-orbit-crm-revenue-overview-chart').screenshot({
    path: `test-results/dashboard-tooltip-${test.info().project.name}.png`,
    animations: 'disabled',
  })
  expect(middle.x).toBeGreaterThan(first.x + 100)
  expect(Math.abs(middle.x - (cursor.x + cursor.width / 2 + 12))).toBeLessThan(2)
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 900 })
    for (const date of ['2026-02-14', '2026-03-01', '2026-03-15']) {
      await page.getByTestId(`vue-orbit-crm-revenue-overview-date-${date}`).click()
      const bounds = (await plot.boundingBox())!
      const tip = (await value.boundingBox())!
      expect(tip.x).toBeGreaterThanOrEqual(bounds.x)
      expect(tip.x + tip.width).toBeLessThanOrEqual(bounds.x + bounds.width)
      expect(tip.y).toBeGreaterThanOrEqual(bounds.y)
      expect(tip.y + tip.height).toBeLessThanOrEqual(bounds.y + bounds.height)
    }
  }
  await audit(page)
})
