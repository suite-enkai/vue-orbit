import { test, expect, type Page } from '@playwright/test'
import { dashboardData } from '../src/mocks/demo/data.js'

async function audit(page: Page) {
  const ids = await page
    .locator('[data-testid]')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
  expect(ids.length).toBeGreaterThan(0)
  expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
  expect(new Set(ids).size).toBe(ids.length)
  for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
}

test.beforeEach(async ({ page }) => {
  await page.route('**/demo/dashboard', (route) => route.fulfill({ json: dashboardData }))
})

test('tags únicas na navegação, menus e troca de idioma e tema', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByTestId('vue-orbit-home-explore-hero')).toHaveAccessibleName(
    'Explorar a demo',
  )
  await expect(page.getByTestId('vue-orbit-home-explore-footer')).toHaveCount(1)
  await audit(page)
  await page.getByTestId('vue-orbit-preferences-header-language-trigger').press('Enter')
  await expect(page.getByTestId('vue-orbit-preferences-header-language-menu')).toBeVisible()
  await audit(page)
  await page.getByTestId('vue-orbit-preferences-header-language-en').click()
  await expect(page.getByTestId('vue-orbit-home-title')).toHaveText(
    'Your next project starts here.',
  )
  await page.getByTestId('vue-orbit-preferences-header-theme-trigger').click()
  await audit(page)
  await page.getByTestId('vue-orbit-preferences-header-theme-dark').click()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.getByTestId('vue-orbit-home-about').click()
  await expect(page.getByTestId('vue-orbit-about-page')).toBeVisible()
  await page.getByTestId('vue-orbit-navigation-packages').click()
  await expect(page.getByTestId('vue-orbit-packages-title')).toBeVisible()
  await page.getByTestId('vue-orbit-packages-package-toggle-data').press('Enter')
  await expect(page.getByTestId('vue-orbit-packages-package-group-data')).toHaveAttribute(
    'open',
    '',
  )
  await audit(page)
  await page.getByTestId('vue-orbit-navigation-demo').click()
  await expect(page.getByTestId('vue-orbit-dashboard-metric-employees')).toContainText('262')
  await audit(page)
})

test('tags acompanham filtros, paginação, perfil e conclusão local', async ({ page }) => {
  await page.goto('/#/demo')
  await page.getByTestId('vue-orbit-demo-reveal-candidates').scrollIntoViewIfNeeded()
  await expect(page.getByTestId('vue-orbit-demo-reveal-candidates')).toHaveAttribute(
    'aria-busy',
    'false',
  )
  await expect(page.getByTestId('vue-orbit-dashboard-metric-employees')).toContainText('262')
  await expect(page.getByTestId('vue-orbit-candidates-dashboard-row-00630031')).toHaveCount(1)
  await expect(page.getByTestId('vue-orbit-candidates-dashboard-row-00630032')).toHaveCount(1)
  await audit(page)
  await expect(page.getByTestId('vue-orbit-candidates-dashboard-previous')).toBeDisabled()
  await page.getByTestId('vue-orbit-candidates-dashboard-next').click()
  await expect(page.getByTestId('vue-orbit-candidates-dashboard-row-00630036')).toBeVisible()
  await page.getByTestId('vue-orbit-candidates-dashboard-search').fill('Ana Martins')
  await page.getByTestId('vue-orbit-candidates-dashboard-profile-open-00630031').click()
  const profile = page.getByTestId('vue-orbit-candidates-dashboard-profile-00630031')
  await expect(profile).toHaveRole('dialog')
  await expect(profile).toContainText('ana.martins@example.com')
  await expect(
    page.getByTestId('vue-orbit-candidates-dashboard-profile-dismiss-00630031'),
  ).toBeVisible()
  await audit(page)
  await profile.press('Escape')
  await expect(profile).toHaveCount(0)
  await expect(
    page.getByTestId('vue-orbit-candidates-dashboard-profile-open-00630031'),
  ).toBeFocused()
  await page.getByTestId('vue-orbit-candidates-dashboard-profile-open-00630031').click()
  await page.getByTestId('vue-orbit-candidates-dashboard-profile-close-00630031').click()
  await page.getByTestId('vue-orbit-candidates-dashboard-search').fill('inexistente')
  await expect(page.getByTestId('vue-orbit-candidates-dashboard-empty')).toBeVisible()
  await page.getByTestId('vue-orbit-candidates-dashboard-search').clear()
  await page.getByTestId('vue-orbit-candidates-dashboard-stage-trigger').click()
  await audit(page)
  await page.getByTestId('vue-orbit-candidates-dashboard-stage-offer').click()
  await expect(page.getByTestId('vue-orbit-candidates-dashboard-results')).toContainText(
    '2 candidatos',
  )
  await page.getByTestId('vue-orbit-dashboard-period-trigger').click()
  await audit(page)
  await page.getByTestId('vue-orbit-dashboard-period-3').click()
  await page.getByTestId('vue-orbit-dashboard-department-trigger').click()
  await audit(page)
  await page.getByTestId('vue-orbit-dashboard-department-people').click()
  await expect(page.getByTestId('vue-orbit-dashboard-metric-employees')).toContainText('28')
  await expect(page.getByTestId('vue-orbit-dashboard-jobs-empty')).toBeVisible()
  await expect(page.getByTestId('vue-orbit-dashboard-agenda-empty')).toBeVisible()
  const next = page.getByTestId('vue-orbit-onboarding-dashboard-next-006f0031')
  await page.getByTestId('vue-orbit-demo-reveal-onboarding').scrollIntoViewIfNeeded()
  await expect(page.getByTestId('vue-orbit-demo-reveal-onboarding')).toHaveAttribute(
    'aria-busy',
    'false',
  )
  await next.click()
  await next.click()
  await expect(next).toBeDisabled()
  await expect(page.getByTestId('vue-orbit-onboarding-dashboard-status-006f0031')).toHaveText(
    'Integração concluída',
  )
  const download = page.waitForEvent('download')
  await page.getByTestId('vue-orbit-dashboard-export').click()
  await download
  await expect(page.getByTestId('vue-orbit-dashboard-export-success')).toBeVisible()
  await page.getByTestId('vue-orbit-dashboard-guide-toggle').press('Enter')
  await audit(page)
})

test('tags nos estados pendente, erro, recuperação e vazio', async ({ page }) => {
  let release!: () => void
  const pending = new Promise<void>((resolve) => {
    release = resolve
  })
  let calls = 0
  await page.route('**/demo/dashboard', async (route) => {
    calls++
    if (calls === 1) {
      await pending
      await route.fulfill({ status: 500, json: { message: 'Falha simulada' } })
    } else {
      await route.fulfill({
        json: {
          departments: [],
          months: [],
          jobs: [],
          candidates: [],
          interviews: [],
          onboarding: [],
        },
      })
    }
  })
  await page.goto('/#/demo')
  await expect(page.getByTestId('vue-orbit-dashboard-loading')).toBeVisible()
  await expect(page.getByTestId('vue-orbit-dashboard-skeleton')).toBeVisible()
  await expect(page.getByTestId('vue-orbit-dashboard-export')).toBeDisabled()
  await audit(page)
  release()
  await expect(page.getByTestId('vue-orbit-dashboard-error')).toBeVisible()
  await expect(page.getByTestId('vue-orbit-dashboard-skeleton')).toHaveCount(0)
  await audit(page)
  await page.getByTestId('vue-orbit-dashboard-retry').click()
  await expect(page.getByTestId('vue-orbit-dashboard-empty')).toBeVisible()
  await expect(page.getByTestId('vue-orbit-dashboard-skeleton')).toHaveCount(0)
  await expect(page.getByTestId('vue-orbit-dashboard-export')).toBeDisabled()
  await audit(page)
})

test('contrato com candidatos duplicados mostra erro e recupera sem repetir seletores', async ({
  page,
}) => {
  let valid = false
  const duplicate = dashboardData.candidates[0]!
  await page.route('**/demo/dashboard', (route) =>
    route.fulfill({
      json: valid ? dashboardData : { ...dashboardData, candidates: [duplicate, duplicate] },
    }),
  )
  await page.goto('/#/demo')
  await expect(page.getByTestId('vue-orbit-dashboard-error')).toBeVisible()
  await expect(page.getByTestId('vue-orbit-dashboard-results')).toHaveCount(0)
  await expect(page.getByTestId('vue-orbit-dashboard-export')).toBeDisabled()
  await audit(page)
  valid = true
  await page.getByTestId('vue-orbit-dashboard-retry').click()
  await expect(page.getByTestId('vue-orbit-dashboard-results')).toBeVisible()
  await expect(page.getByTestId('vue-orbit-dashboard-error')).toHaveCount(0)
  await expect(page.getByTestId('vue-orbit-candidates-dashboard-row-00630031')).toHaveCount(1)
  await expect(page.getByTestId('vue-orbit-candidates-dashboard-row-00630032')).toHaveCount(1)
  await audit(page)
})
