import { test, expect } from '@playwright/test'
import { dashboardData } from '../src/mocks/demo/data.js'
import { packageGroups } from '../src/features/Packages/data/packages.js'
import { testKey } from '../src/shared/helpers/testKey.js'

for (const viewport of [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 375, height: 812 },
]) {
  test(`menubar: rotas, teclado e temas em ${viewport.name}`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.route('**/demo/dashboard', (route) => route.fulfill({ json: dashboardData }))
    await page.goto('/')
    await expect(page.getByTestId('vue-orbit-footer-github')).toHaveCount(1)
    const menubar = page.getByTestId('vue-orbit-navigation-menubar')
    const bar = page.getByTestId('vue-orbit-navigation-bar')
    await expect(bar.getByTestId('vue-orbit-navigation-brand')).toHaveCount(1)
    await expect(bar.getByTestId('vue-orbit-navigation-menubar')).toHaveCount(1)
    await expect(bar.getByTestId('vue-orbit-preferences-header-root')).toHaveCount(1)
    await expect(menubar).toHaveRole('navigation')
    await expect(menubar).toHaveAccessibleName('Navegação principal')
    const home = page.getByTestId('vue-orbit-navigation-home')
    await expect(home).toHaveAttribute('aria-current', 'page')
    await expect(home).toHaveCSS('height', viewport.name === 'desktop' ? '48px' : '44px')
    const indicator = home.getByTestId('vue-orbit-navigation-indicator-home')
    await expect(indicator).toBeVisible()
    await expect
      .poll(() =>
        indicator.evaluate((element) => {
          const { borderTopLeftRadius } =
            element.ownerDocument.defaultView!.getComputedStyle(element)
          return Number.parseFloat(borderTopLeftRadius) >= element.clientHeight / 2
        }),
      )
      .toBe(true)
    expect(
      await bar.evaluate((element) => {
        const { borderTopLeftRadius } = element.ownerDocument.defaultView!.getComputedStyle(element)
        return Number.parseFloat(borderTopLeftRadius) >= element.clientHeight / 2
      }),
    ).toBe(viewport.name === 'desktop')
    await home.focus()
    // WebKit no macOS segue a preferência do sistema: Option+Tab inclui links.
    await home.press(
      process.platform === 'darwin' && testInfo.project.name === 'webkit' ? 'Alt+Tab' : 'Tab',
    )
    const about = page.getByTestId('vue-orbit-navigation-about')
    await expect(about).toBeFocused()
    await about.press(
      process.platform === 'darwin' && testInfo.project.name === 'webkit' ? 'Alt+Tab' : 'Tab',
    )
    const maintenance = page.getByTestId('vue-orbit-navigation-maintenance')
    await expect(maintenance).toBeFocused()
    await maintenance.press(
      process.platform === 'darwin' && testInfo.project.name === 'webkit' ? 'Alt+Tab' : 'Tab',
    )
    const demo = page.getByTestId('vue-orbit-navigation-demo')
    await expect(demo).toBeFocused()
    await demo.press('Enter')
    await expect(demo).toHaveAttribute('aria-current', 'page')
    await expect(home).not.toHaveAttribute('aria-current', 'page')
    // No celular, o aviso da Demo deixa os indicadores abaixo da dobra.
    // A contagem começa quando a região entra na área visível.
    await page.getByTestId('vue-orbit-dashboard-metric-employees').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('vue-orbit-dashboard-metric-employees')).toContainText('262')
    await expect(page.getByTestId('vue-orbit-footer-github')).toHaveCount(0)
    await page.getByTestId('vue-orbit-navigation-packages').click()
    await expect(page).toHaveURL(/#\/packages$/)
    await expect(page).toHaveTitle('Pacotes · Vue Orbit')
    await expect(page.getByTestId('vue-orbit-packages-title')).toBeInViewport()
    await expect(page.getByTestId('vue-orbit-navigation-packages')).toHaveAttribute(
      'aria-current',
      'page',
    )
    for (const group of packageGroups.filter((item) => item.id !== 'application')) {
      await page.getByTestId(`vue-orbit-packages-package-toggle-${group.id}`).press('Enter')
    }
    for (const group of packageGroups) {
      for (const pkg of group.packages) {
        await expect(
          page.getByTestId(`vue-orbit-packages-package-name-${group.id}-${testKey(pkg.name)}`),
        ).toHaveText(pkg.name)
        await expect(
          page.getByTestId(
            `vue-orbit-packages-package-description-${group.id}-${testKey(pkg.name)}`,
          ),
        ).toBeVisible()
      }
    }
    const packageIds = await page
      .locator('[data-testid]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
    expect(new Set(packageIds).size).toBe(packageIds.length)
    expect(packageIds.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
    for (const id of packageIds) await expect(page.getByTestId(id)).toHaveCount(1)
    await page.getByTestId('vue-orbit-packages-package-toggle-data').press('Space')
    await expect(page.getByTestId('vue-orbit-packages-package-group-data')).not.toHaveAttribute(
      'open',
    )
    expect(
      await page.locator('html').evaluate((element) => element.scrollWidth),
    ).toBeLessThanOrEqual(viewport.width)
    await page.reload()
    await expect(page.getByTestId('vue-orbit-packages-title')).toHaveText(
      'Conheça os pacotes da base',
    )
    await page.getByTestId('vue-orbit-navigation-maintenance').click()
    await expect(page.getByTestId('vue-orbit-navigation-maintenance')).toHaveAttribute(
      'aria-current',
      'page',
    )
    const backgrounds: string[] = []
    await expect(page.getByTestId('vue-orbit-footer-cta-title')).toHaveCount(0)
    const footer = page.getByTestId('vue-orbit-footer-bar')
    const footerBackgrounds: string[] = []
    await expect(page.getByTestId('vue-orbit-footer')).toHaveRole('contentinfo')
    await expect(page.getByTestId('vue-orbit-footer-tagline')).toHaveText('Suas ideias em órbita.')
    await expect(page.getByTestId('vue-orbit-footer-copyright')).toContainText('Vue Orbit')
    const enkai = page.getByTestId('vue-orbit-footer-enkai-link')
    await expect(enkai).toHaveRole('link')
    await expect(enkai).toHaveAccessibleName('Suite enkai · enkai.cc')
    await expect(enkai).toHaveAttribute('href', 'https://enkai.cc')
    await enkai.focus()
    await enkai.press(
      process.platform === 'darwin' && testInfo.project.name === 'webkit' ? 'Alt+Tab' : 'Tab',
    )
    await expect(page.getByTestId('vue-orbit-footer-link-explore-home')).toBeFocused()
    await expect(page.getByTestId('vue-orbit-footer-link-learn-vue')).toHaveAttribute(
      'href',
      'https://vuejs.org/guide/quick-start.html',
    )
    for (const theme of ['dark', 'light']) {
      await page.getByTestId('vue-orbit-preferences-header-theme-trigger').click()
      await expect(page.getByTestId('vue-orbit-preferences-header-theme-menu')).toHaveCount(1)
      for (const option of ['light', 'dark', 'auto']) {
        await expect(page.getByTestId(`vue-orbit-preferences-header-theme-${option}`)).toHaveCount(
          1,
        )
      }
      await page.getByTestId(`vue-orbit-preferences-header-theme-${theme}`).click()
      await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /dark/ : /^(?!.*\bdark\b)/)
      backgrounds.push(
        await bar.evaluate(
          (element) => element.ownerDocument.defaultView!.getComputedStyle(element).backgroundColor,
        ),
      )
      footerBackgrounds.push(
        await footer.evaluate(
          (element) => element.ownerDocument.defaultView!.getComputedStyle(element).backgroundColor,
        ),
      )
      await page.reload()
      await expect(page.getByTestId('vue-orbit-navigation-maintenance')).toHaveAttribute(
        'aria-current',
        'page',
      )
      await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /dark/ : /^(?!.*\bdark\b)/)
    }
    expect(backgrounds[0]).not.toBe(backgrounds[1])
    expect(footerBackgrounds[0]).not.toBe(footerBackgrounds[1])
    for (const language of ['en', 'es', 'pt-br']) {
      await page.getByTestId('vue-orbit-preferences-header-language-trigger').click()
      await expect(page.getByTestId('vue-orbit-preferences-header-language-menu')).toHaveCount(1)
      for (const option of ['en', 'es', 'pt-br']) {
        await expect(
          page.getByTestId(`vue-orbit-preferences-header-language-${option}`),
        ).toHaveCount(1)
      }
      await page.getByTestId(`vue-orbit-preferences-header-language-${language}`).click()
      await expect(page.getByTestId('vue-orbit-preferences-header-language-menu')).toHaveCount(0)
      await expect(page.getByTestId('vue-orbit-footer')).not.toContainText('Eduardo R. Cunha')
      await expect(enkai).toHaveAccessibleName('Suite enkai · enkai.cc')
      await expect(page.getByTestId('vue-orbit-footer-tagline')).toHaveText(
        {
          en: 'Your ideas in orbit.',
          es: 'Tus ideas en órbita.',
          'pt-br': 'Suas ideias em órbita.',
        }[language]!,
      )
      for (const item of ['home', 'demo', 'packages', 'about', 'maintenance', 'agent'])
        await expect(page.getByTestId(`vue-orbit-navigation-${item}`)).toBeVisible()
      expect(
        await page.locator('html').evaluate((element) => element.scrollWidth),
      ).toBeLessThanOrEqual(viewport.width)
    }
    const ids = await page
      .locator('[data-testid]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
    expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
    await page.getByTestId('vue-orbit-footer-link-explore-about').click()
    await expect(page.getByTestId('vue-orbit-about-title')).toBeInViewport()
    await expect(page.getByTestId('vue-orbit-footer-github')).toHaveCount(0)
    await page.getByTestId('vue-orbit-footer-brand').click()
    await expect(page.getByTestId('vue-orbit-footer-github')).toHaveCount(1)
    await expect(page.getByTestId('vue-orbit-footer-github')).toHaveAttribute(
      'href',
      'https://github.com/suite-enkai/vue-orbit',
    )
    await page.getByTestId('vue-orbit-footer-link-learn-guide').click()
    await expect(page.getByTestId('vue-orbit-maintenance-title')).toBeInViewport()
    await page.getByTestId('vue-orbit-footer-brand').click()
    await expect(page.getByTestId('vue-orbit-navigation-home')).toHaveAttribute(
      'aria-current',
      'page',
    )
    await expect(page.getByTestId('vue-orbit-home-title')).toBeInViewport()
    await expect
      .poll(() =>
        page.locator('html').evaluate((element) => element.ownerDocument.defaultView!.scrollY),
      )
      .toBe(0)
    await page.goBack()
    await expect(page).toHaveURL(/#\/maintenance$/)
    await expect(page.getByTestId('vue-orbit-navigation-maintenance')).toHaveAttribute(
      'aria-current',
      'page',
    )
    await expect(page.getByTestId('vue-orbit-footer-brand')).toBeInViewport()
  })
}

for (const path of ['/', '/#/demo']) {
  test(`tabulação começa na marca sem atalho em ${path}`, async ({ page }, testInfo) => {
    await page.route('**/demo/dashboard', (route) => route.fulfill({ json: dashboardData }))
    await page.goto(path)
    const title = page.getByTestId(
      path === '/' ? 'vue-orbit-home-title' : 'vue-orbit-dashboard-title',
    )
    await expect(title).toBeVisible()
    const url = page.url()
    const skip = page.getByTestId('vue-orbit-navigation-skip')
    await expect(skip).toHaveAttribute('tabindex', '-1')
    await page.keyboard.press(
      process.platform === 'darwin' && testInfo.project.name === 'webkit' ? 'Alt+Tab' : 'Tab',
    )
    await expect(page.getByTestId('vue-orbit-navigation-brand')).toBeFocused()
    await expect(skip).not.toBeFocused()
    await expect(skip).toHaveCSS('position', 'absolute')
    await expect(skip).toHaveCSS('width', '1px')
    await expect(skip).toHaveRole('link')
    await expect(skip).toHaveAccessibleName('Ir para o conteúdo')
    await skip.focus()
    await skip.press('Enter')
    await expect(page).toHaveURL(url)
    await expect(page.getByTestId('vue-orbit-navigation-content')).toBeFocused()
    await expect(title).toBeInViewport()
    await expect(page.getByTestId('vue-orbit-navigation-skip')).toHaveCount(1)
    await expect(page.getByTestId('vue-orbit-navigation-content')).toHaveCount(1)
  })
}

for (const width of [390, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`foco por teclado usa a cor primária em ${width}px e ${theme}`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width, height: 900 })
      await page.addInitScript((mode) => localStorage.setItem('theme.mode', mode), theme)
      await page.goto('/')
      await expect(page.getByTestId('vue-orbit-navigation-menubar')).toHaveCSS(
        'border-top-width',
        '0px',
      )
      const home = page.getByTestId('vue-orbit-navigation-home')
      const about = page.getByTestId('vue-orbit-navigation-about')
      await home.focus()
      await home.press(
        process.platform === 'darwin' && testInfo.project.name === 'webkit' ? 'Alt+Tab' : 'Tab',
      )
      await expect(about).toBeFocused()
      await expect(about).not.toHaveCSS('box-shadow', 'none')
      await page.getByTestId('vue-orbit-navigation-bar').screenshot({
        path: `/private/tmp/vue-orbit-focus-${width}-${theme}-${testInfo.project.name}.png`,
      })
      await page
        .locator('html')
        .evaluate((element) => element.style.setProperty('--primary', 'rgb(133, 51, 184)'))
      for (const id of [
        'vue-orbit-navigation-brand',
        'vue-orbit-navigation-home',
        'vue-orbit-navigation-maintenance',
        'vue-orbit-navigation-demo',
        'vue-orbit-navigation-packages',
        'vue-orbit-navigation-agent',
        'vue-orbit-navigation-about',
      ]) {
        const link = page.getByTestId(id)
        await link.focus()
        await expect(link).toBeFocused()
        await expect(link).toHaveCSS('border-color', 'rgb(133, 51, 184)')
        await expect(link).not.toHaveCSS('box-shadow', 'none')
      }
      for (const id of [
        'vue-orbit-footer-brand',
        'vue-orbit-footer-enkai-link',
        'vue-orbit-footer-link-explore-home',
        'vue-orbit-footer-link-explore-github',
      ]) {
        const link = page.getByTestId(id)
        await link.focus()
        await expect(link).toBeFocused()
        await expect(link).toHaveCSS('outline-color', 'rgb(133, 51, 184)')
        await expect(link).toHaveCSS('outline-width', '2px')
      }
    })
  }
}
