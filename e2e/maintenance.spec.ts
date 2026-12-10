import { test, expect } from '@playwright/test'

test('abre manutenção, expande comandos pelo teclado e preserva a rota ao traduzir', async ({
  page,
}) => {
  await page.goto('/')
  await page.getByTestId('vue-orbit-home-guide').click()
  await expect(page).toHaveURL(/#\/maintenance$/)
  await expect(page.getByTestId('vue-orbit-maintenance-title')).toHaveText('Comandos e manutenção')
  await expect(page).toHaveTitle('Manutenção · Vue Orbit')
  // A comparação de coordenadas exige o estado final da entrada da página.
  await expect(page.getByTestId('vue-orbit-maintenance-page')).toHaveCSS('transform', 'none')
  await expect(page.getByTestId('vue-orbit-maintenance-page')).toHaveCSS('opacity', '1')
  const bun = page.getByTestId('vue-orbit-maintenance-install-bun')
  const viteplus = page.getByTestId('vue-orbit-maintenance-install-viteplus')
  await expect(bun).toContainText('bun --version')
  await expect(viteplus).toContainText('vp help')
  await expect(page.getByTestId('vue-orbit-maintenance-install-docs-bun')).toHaveAttribute(
    'href',
    'https://bun.sh/docs/installation',
  )
  await expect(page.getByTestId('vue-orbit-maintenance-install-docs-viteplus')).toHaveAttribute(
    'href',
    'https://viteplus.dev/guide/global-cli',
  )
  const bunTop = await bun.evaluate((element) => element.getBoundingClientRect().top)
  const viteTop = await viteplus.evaluate((element) => element.getBoundingClientRect().top)
  expect(bunTop).toBeLessThanOrEqual(viteTop)
  expect(
    await page
      .getByTestId('vue-orbit-maintenance-setup')
      .evaluate((element) => element.getBoundingClientRect().top),
  ).toBeGreaterThan(viteTop)
  await expect(page.getByTestId('vue-orbit-maintenance-command-install')).toBeVisible()
  await expect(page.getByTestId('vue-orbit-maintenance-setup')).toContainText('vp install')
  for (const example of ['schema', 'service', 'query', 'mock']) {
    await expect(page.getByTestId(`vue-orbit-maintenance-example-${example}`)).toBeVisible()
  }
  await expect(page.getByTestId('vue-orbit-maintenance-example-service')).toContainText(
    'DashboardSchema.parse',
  )
  expect(await page.locator('html').evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  )
  await expect(page.getByTestId('vue-orbit-maintenance-command-check')).toBeHidden()
  for (const group of ['validation', 'production', 'diagnostics']) {
    await page.getByTestId(`vue-orbit-maintenance-toggle-${group}`).press('Enter')
    await expect(page.getByTestId(`vue-orbit-maintenance-group-${group}`)).toHaveAttribute(
      'open',
      '',
    )
  }
  await expect(page.getByTestId('vue-orbit-maintenance-command-build')).toContainText(
    'vp run build',
  )
  await expect(page.getByTestId('vue-orbit-maintenance-command-e2e')).toBeVisible()
  const ids = await page
    .locator('[data-testid]')
    .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
  expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
  expect(new Set(ids).size).toBe(ids.length)
  for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
  await page.getByTestId('vue-orbit-maintenance-toggle-validation').press('Enter')
  await expect(page.getByTestId('vue-orbit-maintenance-command-check')).toBeHidden()
  await page.getByTestId('vue-orbit-preferences-header-language-trigger').click()
  await page.getByTestId('vue-orbit-preferences-header-language-en').click()
  await expect(page.getByTestId('vue-orbit-maintenance-title')).toHaveText(
    'Commands and maintenance',
  )
  await expect(page).toHaveTitle('Maintenance · Vue Orbit')
  await expect(page.getByTestId('vue-orbit-maintenance-example-schema')).toContainText(
    'Define the data contract',
  )
  await page.reload()
  await expect(page.getByTestId('vue-orbit-maintenance-title')).toHaveText(
    'Commands and maintenance',
  )
  await page.getByTestId('vue-orbit-preferences-header-language-trigger').click()
  await page.getByTestId('vue-orbit-preferences-header-language-es').click()
  await expect(page.getByTestId('vue-orbit-maintenance-title')).toHaveText(
    'Comandos y mantenimiento',
  )
  await expect(page.getByTestId('vue-orbit-maintenance-example-query')).toContainText(
    'Muestra los estados',
  )
  await page.getByTestId('vue-orbit-navigation-home').click()
  await page.getByTestId('vue-orbit-navigation-maintenance').click()
  await expect(page.getByTestId('vue-orbit-maintenance-setup')).toBeVisible()
})
