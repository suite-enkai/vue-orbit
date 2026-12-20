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

test('Cinema: reserva local, teclado, assentos ocupados e isolamento da sessão', async ({
  page,
}) => {
  await page.getByTestId('vue-orbit-demo-tab-games').focus()
  await page.getByTestId('vue-orbit-demo-tab-games').press('ArrowRight')
  await expect(page.getByTestId('vue-orbit-demo-tab-cinema')).toBeFocused()
  await expect(page.getByTestId('vue-orbit-cinema-page')).toBeVisible()
  await expect(page.getByTestId('vue-orbit-games-page')).toHaveCount(0)
  await expect(page.getByTestId('vue-orbit-cinema-total')).toContainText(/R\$\s*52,00/)
  await expect(page.getByTestId('vue-orbit-cinema-session')).toHaveRole('combobox')
  await expect(page.getByTestId(/^vue-orbit-cinema-seat-[abc][1-8]$/)).toHaveCount(24)
  await expect(page.getByTestId('vue-orbit-cinema-seat-a2')).toBeDisabled()
  await page.getByTestId('vue-orbit-cinema-seat-b7').press('Space')
  await expect(page.getByTestId('vue-orbit-cinema-seat-b7')).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await page.getByTestId('vue-orbit-cinema-seat-a1').press('Enter')
  await page.getByTestId('vue-orbit-cinema-snack-add-classic').click()
  await expect(page.getByTestId('vue-orbit-cinema-total')).toContainText(/R\$\s*74,00/)
  await page.getByTestId('vue-orbit-cinema-session').click()
  await expect(page.getByTestId('vue-orbit-cinema-session-menu')).toHaveRole('listbox')
  await audit(page)
  await page.getByTestId('vue-orbit-cinema-session-option-evening').click()
  await expect(page.getByTestId('vue-orbit-cinema-book')).toBeDisabled()
  await expect(page.getByTestId('vue-orbit-cinema-selected-seats')).toHaveText(
    'Escolha seus lugares',
  )
  await page.getByTestId('vue-orbit-cinema-seat-c8').click()
  await expect(page.getByTestId('vue-orbit-cinema-total')).toContainText(/R\$\s*48,00/)
  await page.getByTestId('vue-orbit-cinema-book').click()
  await expect(page.getByTestId('vue-orbit-cinema-success')).toContainText('Nenhum pagamento')
  await expect(page.getByTestId('vue-orbit-cinema-book')).toBeDisabled()
  await audit(page)
  await page.getByTestId('vue-orbit-cinema-movie-shazam').click()
  await expect(page.getByTestId('vue-orbit-cinema-success')).toHaveCount(0)
  await expect(page.getByTestId('vue-orbit-cinema-book')).toBeDisabled()
  await expect(page.getByTestId('vue-orbit-cinema-hero')).toContainText('Shazam!')
  await page.getByTestId('vue-orbit-cinema-snacks-link').click()
  await expect(page.getByTestId('vue-orbit-cinema-snacks')).toBeFocused()
  await page.getByTestId('vue-orbit-cinema-ticket-link').click()
  await expect(page.getByTestId('vue-orbit-cinema-ticket')).toBeFocused()
})

test('Cinema: favoritos, pesquisa, recuperação e idioma', async ({ page }) => {
  await page.getByTestId('vue-orbit-demo-tab-cinema').click()
  await page.getByTestId('vue-orbit-cinema-favorites').click()
  await expect(page.getByTestId('vue-orbit-cinema-empty')).toBeVisible()
  await page.getByTestId('vue-orbit-cinema-favorite-toggle').click()
  await expect(page.getByTestId('vue-orbit-cinema-result-count')).toHaveText('1 filme')
  await page.getByTestId('vue-orbit-cinema-search').fill('Scream')
  await expect(page.getByTestId('vue-orbit-cinema-empty')).toBeVisible()
  await page.getByTestId('vue-orbit-cinema-clear').click()
  await expect(page.getByTestId('vue-orbit-cinema-result-count')).toHaveText('5 filmes')
  await page.getByTestId('vue-orbit-cinema-search').fill('Scream')
  await expect(page.getByTestId('vue-orbit-cinema-movie-scream')).toBeVisible()
  await page.getByTestId('vue-orbit-cinema-home').click()
  await page.getByTestId('vue-orbit-preferences-header-language-trigger').click()
  await page.getByTestId('vue-orbit-preferences-header-language-en').click()
  await expect(page.getByTestId('vue-orbit-preferences-header-language-menu')).toBeHidden()
  await expect(page.getByTestId('vue-orbit-cinema-search')).toHaveAccessibleName(
    'Search for a movie',
  )
  await audit(page)
})

test('Cinema: desktop escuro, celular claro e movimento reduzido', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.getByTestId('vue-orbit-demo-tab-cinema').click()
  await page.getByTestId('vue-orbit-preferences-header-theme-trigger').click()
  await page.getByTestId('vue-orbit-preferences-header-theme-dark').click()
  await expect(page.getByTestId('vue-orbit-preferences-header-theme-menu')).toBeHidden()
  await expect(page.locator('html')).toHaveClass(/dark/)
  // Capturas visuais aguardam a mídia externa; o fluxo de reserva usa dados locais.
  await expect
    .poll(
      () =>
        page
          .getByTestId('vue-orbit-cinema-page')
          .locator('img')
          .evaluateAll((images) =>
            images.every(
              (image) => Reflect.get(image, 'complete') && Reflect.get(image, 'naturalWidth') > 0,
            ),
          ),
      { timeout: 15000 },
    )
    .toBe(true)
  await page.locator('html').evaluate((element) => {
    element.scrollTop = 0
  })
  await page.screenshot({
    path: `test-results/cinema-${test.info().project.name}-desktop.png`,
    fullPage: true,
    animations: 'disabled',
  })
  await page.getByTestId('vue-orbit-preferences-header-theme-trigger').click()
  await page.getByTestId('vue-orbit-preferences-header-theme-light').click()
  await expect(page.getByTestId('vue-orbit-preferences-header-theme-menu')).toBeHidden()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await page.setViewportSize({ width: 320, height: 844 })
  await expect(page.getByTestId('vue-orbit-cinema-page')).toHaveCSS('opacity', '1')
  expect(await page.locator('html').evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(
    320,
  )
  for (const action of ['home', 'favorites', 'snacks-link', 'ticket-link']) {
    expect(
      await page
        .getByTestId(`vue-orbit-cinema-${action}`)
        .evaluate((element) => element.scrollWidth <= element.clientWidth),
    ).toBe(true)
  }
  await page.getByTestId('vue-orbit-cinema-seat-a1').click()
  await expect(page.getByTestId('vue-orbit-cinema-selected-seats')).toContainText('A1')
  await audit(page)
  await page.locator('html').evaluate((element) => {
    element.scrollTop = 0
  })
  await page.screenshot({
    path: `test-results/cinema-${test.info().project.name}-mobile.png`,
    fullPage: true,
    animations: 'disabled',
  })
})
