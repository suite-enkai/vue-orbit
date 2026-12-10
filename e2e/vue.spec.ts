import { test, expect } from '@playwright/test'
import { dashboardData } from '../src/mocks/demo/data.js'

test('abre a Demo pela página inicial e carrega o dashboard', async ({ page }) => {
  await page.route('**/demo/dashboard', (route) => route.fulfill({ json: dashboardData }))
  await page.goto('/')
  await expect(page.getByTestId('vue-orbit-home-title')).toHaveRole('heading')
  await expect(page.getByTestId('vue-orbit-home-title')).toHaveText(
    'Seu novo projeto começa por aqui.',
  )
  await page.getByTestId('vue-orbit-home-explore-hero').click()
  await expect(page).toHaveURL(/#\/demo$/)
  await expect(page.getByTestId('vue-orbit-dashboard-metric-employees')).toContainText('262')
  await expect(page.getByTestId('vue-orbit-dashboard-metric-vacancies')).toContainText('10')
})

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1440, height: 1000 },
]) {
  for (const theme of ['light', 'dark']) {
    test(`hero centralizada em ${viewport.width}px no tema ${theme}`, async ({ page }) => {
      await page.setViewportSize(viewport)
      await page.addInitScript((mode) => localStorage.setItem('theme.mode', mode), theme)
      await page.goto('/')
      await expect(page.locator('html')).toHaveCSS('color-scheme', theme)
      await expect(page.getByTestId('vue-orbit-home-page')).toHaveCSS('opacity', '1')
      const hero = page.getByTestId('vue-orbit-home-hero')
      await expect(hero).toHaveCount(1)
      await expect(hero).toBeVisible()
      await expect(page.getByTestId('vue-orbit-home-title')).toHaveText(
        'Seu novo projeto começa por aqui.',
      )
      await expect(hero).toContainText('consultas de API e testes;')
      await expect(page.getByTestId('vue-orbit-home-about')).toHaveAccessibleName(
        'Vue Orbit Conhecer o projeto',
      )
      await expect(page.getByTestId('vue-orbit-home-guide')).toHaveAccessibleName(
        'Começar pelo guia',
      )
      await expect(page.getByTestId('vue-orbit-home-explore-hero')).toHaveAccessibleName(
        'Explorar a demo',
      )
      const ids = await page
        .locator('[data-testid]')
        .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
      expect(new Set(ids).size).toBe(ids.length)
      expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
      for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
      expect(
        await page.locator('html').evaluate((element) => element.scrollWidth),
      ).toBeLessThanOrEqual(viewport.width)
      const title = await page.getByTestId('vue-orbit-home-title').boundingBox()
      expect(title).not.toBeNull()
      expect(Math.abs(title!.x + title!.width / 2 - viewport.width / 2)).toBeLessThan(2)
      await page.screenshot({
        path: `/private/tmp/vue-orbit-hero-${viewport.width}-${theme}-${test.info().project.name}.png`,
        fullPage: true,
      })
      await page.getByTestId('vue-orbit-home-guide').focus()
      await page.getByTestId('vue-orbit-home-guide').press('Enter')
      await expect(page).toHaveURL(/#\/maintenance$/)
      await expect(page.getByTestId('vue-orbit-maintenance-title')).toBeVisible()
    })
  }
}
