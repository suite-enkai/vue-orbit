import { test, expect, type Page } from '@playwright/test'
import images from '../../../public/images/sources.json' with { type: 'json' }
import ptBR from '../../../src/shared/plugins/i18n/pt-BR.json' with { type: 'json' }
import en from '../../../src/shared/plugins/i18n/en-US.json' with { type: 'json' }
import es from '../../../src/shared/plugins/i18n/es-ES.json' with { type: 'json' }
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
})

test('Business e Games: teclado, filtros combinados, detalhes e seleção local', async ({
  page,
}) => {
  await page.goto('/#/demo')
  await expect(page.getByTestId('vue-orbit-dashboard-metric-employees')).toContainText('262')
  await page.getByTestId('vue-orbit-demo-tab-business').focus()
  await page.getByTestId('vue-orbit-demo-tab-business').press('ArrowRight')
  await expect(page.getByTestId('vue-orbit-demo-tab-dashboard')).toBeFocused()
  await page.getByTestId('vue-orbit-demo-tab-dashboard').press('ArrowRight')
  await expect(page.getByTestId('vue-orbit-demo-tab-games')).toBeFocused()
  await expect(page.getByTestId('vue-orbit-games-page')).toBeVisible()
  await expect(page.getByTestId('vue-orbit-dashboard-page')).toHaveCount(0)
  await audit(page)
  await expect(page.getByTestId('vue-orbit-games-product-blade')).toContainText(/R\$\s*13,34/)
  await expect(page.getByTestId('vue-orbit-games-budget-10')).toContainText(/R\$\s*10,00/)
  await page.getByTestId('vue-orbit-games-platform-steam').click()
  await expect(page.getByTestId('vue-orbit-games-result-count')).toHaveText('3 jogos encontrados')
  await page.getByTestId('vue-orbit-games-search').fill('Hades')
  await expect(page.getByTestId('vue-orbit-games-product-hades')).toBeVisible()
  await page.getByTestId('vue-orbit-games-budget-5').click()
  await expect(page.getByTestId('vue-orbit-games-empty')).toBeVisible()
  await page.getByTestId('vue-orbit-games-clear').click()
  await expect(page.getByTestId('vue-orbit-games-result-count')).toHaveText('6 jogos encontrados')
  await page.getByTestId('vue-orbit-games-product-hades').scrollIntoViewIfNeeded()
  await expect(page.getByRole('region', { name: 'Em alta', exact: true })).toHaveCSS('opacity', '1')
  await page.getByTestId('vue-orbit-games-product-hades').click()
  await expect(page.getByTestId('vue-orbit-games-details')).toHaveRole('dialog')
  await expect(page.getByTestId('vue-orbit-games-details')).toContainText(/R\$\s*22,74/)
  await audit(page)
  await page.getByTestId('vue-orbit-games-add').click()
  await expect(page.getByTestId('vue-orbit-games-add')).toBeDisabled()
  await expect(page.getByTestId('vue-orbit-games-added')).toBeVisible()
  await page.getByTestId('vue-orbit-games-details').press('Escape')
  await expect(page.getByTestId('vue-orbit-games-product-hades')).toBeFocused()
  await expect(page.getByTestId('vue-orbit-games-cart')).toContainText('1')
  await page.getByTestId('vue-orbit-demo-tab-business').click()
  await expect(page.getByTestId('vue-orbit-dashboard-metric-employees')).toContainText('262')
})

test('Games: responsividade, temas, banners e traduções', async ({ page }) => {
  await page.goto('/#/demo')
  await page.getByTestId('vue-orbit-demo-tab-games').click()
  await page.getByTestId('vue-orbit-games-slide-cyberpunk').click()
  await expect(page.getByTestId('vue-orbit-games-hero')).toContainText('Night City')
  await page.getByTestId('vue-orbit-preferences-header-theme-trigger').click()
  await page.getByTestId('vue-orbit-preferences-header-theme-dark').click()
  await expect(page.getByTestId('vue-orbit-preferences-header-theme-menu')).toBeHidden()
  await expect(page.locator('html')).toHaveClass(/dark/)
  for (const name of [
    'Suas plataformas',
    'Ofertas imperdíveis',
    'Em alta',
    'Quanto você quer gastar?',
  ]) {
    const section = page.getByRole('region', { name, exact: true })
    await section.scrollIntoViewIfNeeded()
    await expect(section).toHaveCSS('opacity', '1')
  }
  await page.locator('html').evaluate((element) => {
    element.scrollTop = 0
  })
  await page.screenshot({
    animations: 'disabled',
    path: `test-results/games-${test.info().project.name}-dark.png`,
    fullPage: true,
  })
  await page.getByTestId('vue-orbit-preferences-header-language-trigger').click()
  await page.getByTestId('vue-orbit-preferences-header-language-en').click()
  await expect(page.getByTestId('vue-orbit-preferences-header-language-menu')).toBeHidden()
  await expect(page.getByTestId('vue-orbit-games-search')).toHaveAccessibleName(
    'Find your next game',
  )
  await page.getByTestId('vue-orbit-preferences-header-theme-trigger').click()
  await page.getByTestId('vue-orbit-preferences-header-theme-light').click()
  await expect(page.getByTestId('vue-orbit-preferences-header-theme-menu')).toBeHidden()
  await expect(page.locator('html')).not.toHaveClass(/dark/)
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.getByTestId('vue-orbit-games-page')).toBeVisible()
  expect(await page.locator('html').evaluate((element) => element.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  )
  await audit(page)
  await page.locator('html').evaluate((element) => {
    element.scrollTop = 0
  })
  await page.screenshot({
    animations: 'disabled',
    path: `test-results/games-${test.info().project.name}-mobile.png`,
    fullPage: true,
  })
})

test('Games: movimento reduzido preserva conteúdo, moeda e ações', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#/demo')
  await page.getByTestId('vue-orbit-demo-tab-games').click()
  await expect(page.getByTestId('vue-orbit-games-page')).toHaveCSS('opacity', '1')
  await page.getByTestId('vue-orbit-games-slide-elden').click()
  await expect(page.getByTestId('vue-orbit-games-hero')).toContainText('Uma nova aventura')
  await page.getByTestId('vue-orbit-games-budget-10').click()
  await expect(page.getByTestId('vue-orbit-games-result-count')).toHaveText('1 jogos encontrados')
  await page.getByTestId('vue-orbit-games-product-neon').click()
  await expect(page.getByTestId('vue-orbit-games-details')).toContainText(/R\$\s*7,59/)
  await page.getByTestId('vue-orbit-games-add').click()
  await expect(page.getByTestId('vue-orbit-games-added')).toBeVisible()
  await page.getByTestId('vue-orbit-games-details').press('Escape')
  await expect(page.getByTestId('vue-orbit-games-product-neon')).toBeFocused()
  await audit(page)
})

for (const locale of ['pt-BR', 'en', 'es']) {
  test(`Games: banners mantêm a altura em ${locale}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript((value) => localStorage.setItem('app.locale', value), locale)
    await page.goto('/#/demo')
    await page.getByTestId('vue-orbit-demo-tab-games').click()
    await page
      .locator('html')
      .evaluate((element) => element.ownerDocument.fonts.ready.then(() => undefined))
    const hero = page.getByTestId('vue-orbit-games-hero')
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      const height = await hero.evaluate((element) => element.getBoundingClientRect().height)
      const contentTop = await page
        .getByTestId('vue-orbit-games-results')
        .evaluate(
          (element) =>
            element.getBoundingClientRect().top + element.ownerDocument.defaultView!.scrollY,
        )
      for (const slide of ['nba', 'cyberpunk', 'elden']) {
        await page.getByTestId(`vue-orbit-games-slide-${slide}`).click()
        await expect(page.getByTestId(`vue-orbit-games-slide-${slide}`)).toHaveAttribute(
          'aria-pressed',
          'true',
        )
        await expect(hero.getByRole('heading', { level: 1 })).toHaveCount(1)
        expect(await hero.evaluate((element) => element.getBoundingClientRect().height)).toBe(
          height,
        )
        expect(
          await page
            .getByTestId('vue-orbit-games-results')
            .evaluate(
              (element) =>
                element.getBoundingClientRect().top + element.ownerDocument.defaultView!.scrollY,
            ),
        ).toBeCloseTo(contentTop, 0)
        const bannerBottom = await hero.evaluate(
          (element) => element.getBoundingClientRect().bottom,
        )
        const buttonBottom = await page
          .getByTestId('vue-orbit-games-explore')
          .evaluate((element) => element.getBoundingClientRect().bottom)
        expect(buttonBottom).toBeLessThan(bannerBottom)
      }
      expect(
        await page.locator('html').evaluate((element) => element.scrollWidth),
      ).toBeLessThanOrEqual(width)
    }
    await audit(page)
  })
}

for (const [width, theme] of [
  [390, 'light'],
  [1440, 'dark'],
] as const) {
  test(`aviso demonstrativo permanece nas quatro abas em ${width}px e tema ${theme}`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript((mode) => localStorage.setItem('theme.mode', mode), theme)
    await page.goto('/#/demo')
    const notice = page.getByTestId('vue-orbit-demo-notice')
    await expect(notice).toHaveRole('note')
    for (const [locale, messages] of Object.entries({ 'pt-BR': ptBR, en, es })) {
      await page.getByTestId('vue-orbit-preferences-header-language-trigger').click()
      await page
        .getByTestId(`vue-orbit-preferences-header-language-${locale.toLowerCase()}`)
        .click()
      await expect(page.getByTestId('vue-orbit-preferences-header-language-menu')).toBeHidden()
      await expect(notice).toHaveAccessibleName(messages.demo.noticeTitle)
      await expect(notice).toContainText(messages.demo.noticeDescription)
      for (const tab of ['business', 'dashboard', 'games', 'cinema']) {
        await page.getByTestId(`vue-orbit-demo-tab-${tab}`).click()
        await expect(notice).toBeVisible()
        await expect(notice).toHaveCount(1)
        await expect(page.getByTestId(`vue-orbit-demo-panel-${tab}`)).toBeVisible()
      }
    }
    const noticeBottom = await notice.evaluate((el) => el.getBoundingClientRect().bottom)
    const tabsTop = await page
      .getByTestId('vue-orbit-demo-tab-list')
      .evaluate((el) => el.getBoundingClientRect().top)
    expect(noticeBottom).toBeLessThan(tabsTop)
    expect(await page.locator('html').evaluate((el) => el.scrollWidth)).toBeLessThanOrEqual(width)
    await audit(page)
    await notice.scrollIntoViewIfNeeded()
    await page.screenshot({
      path: `/private/tmp/vue-orbit-demo-notice-${width}-${theme}-${testInfo.project.name}.png`,
      animations: 'disabled',
    })
  })
}

test('Demo mantém imagens locais e navegação dentro da aplicação', async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const image of images) {
    const response = await request.get(image.path)
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('image/jpeg')
    expect((await response.body()).length).toBeGreaterThan(1000)
  }
  await page.goto('/#/demo')
  for (const tab of ['business', 'dashboard', 'games', 'cinema']) {
    await page.getByTestId(`vue-orbit-demo-tab-${tab}`).click()
    const panel = page.getByTestId(`vue-orbit-demo-panel-${tab}`)
    await expect(panel).toBeVisible()
    const externalLinks = await panel
      .locator('a[href]')
      .evaluateAll(
        (links) =>
          links.filter(
            (link) =>
              new URL(link.getAttribute('href')!, link.ownerDocument.baseURI).origin !==
              link.ownerDocument.location.origin,
          ).length,
      )
    expect(externalLinks).toBe(0)
    const externalImages = await panel.locator('img[src]').evaluateAll(
      (elements) =>
        elements.filter((element) => {
          const src = element.getAttribute('src')!
          return (
            !src.startsWith('data:') &&
            new URL(src, element.ownerDocument.baseURI).origin !==
              element.ownerDocument.location.origin
          )
        }).length,
    )
    expect(externalImages).toBe(0)
  }
  await audit(page)
})
