import { test, expect, type Page } from '@playwright/test'

async function scrollToFraction(page: Page, fraction: number) {
  await page.getByTestId('vue-orbit-navigation-content').evaluate((element, fraction) => {
    const view = element.ownerDocument.defaultView!
    view.scrollTo({
      top: (element.ownerDocument.documentElement.scrollHeight - view.innerHeight) * fraction,
      behavior: 'instant',
    })
  }, fraction)
}
async function scrollPosition(page: Page) {
  return page
    .getByTestId('vue-orbit-navigation-content')
    .evaluate((element) => element.ownerDocument.defaultView!.scrollY)
}

for (const width of [390, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`voltar ao topo: anel progressivo em ${width}px e ${theme}`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: width === 390 ? 'reduce' : 'no-preference' })
      await page.addInitScript((mode) => localStorage.setItem('theme.mode', mode), theme)
      await page.goto('/')
      await expect(page.getByTestId('vue-orbit-home-title')).toBeVisible()
      await expect(page.getByTestId('vue-orbit-home-page')).toHaveCSS('opacity', '1')
      const button = page.getByTestId('vue-orbit-scroll-top-button')
      const progress = page.getByTestId('vue-orbit-scroll-top-progress')
      const ring = page.getByTestId('vue-orbit-scroll-top-ring')
      await expect(button).toBeHidden()
      await scrollToFraction(page, 0.5)
      await expect(button).toBeVisible()
      await expect(button).toHaveAccessibleName('Voltar ao topo')
      await expect(progress).toHaveRole('progressbar')
      await expect(progress).toHaveAccessibleName('Progresso da rolagem')
      await expect
        .poll(async () => Number(await progress.getAttribute('aria-valuenow')))
        .toBeGreaterThanOrEqual(49)
      await expect
        .poll(async () => Number(await progress.getAttribute('aria-valuenow')))
        .toBeLessThanOrEqual(51)
      await scrollToFraction(page, 0.25)
      await expect
        .poll(async () => Number(await progress.getAttribute('aria-valuenow')))
        .toBeGreaterThanOrEqual(24)
      await expect
        .poll(async () => Number(await progress.getAttribute('aria-valuenow')))
        .toBeLessThanOrEqual(26)
      await scrollToFraction(page, 1)
      await expect(progress).toHaveAttribute('aria-valuenow', '100')
      await expect(ring).toHaveAttribute('stroke-dashoffset', '0')
      await expect(ring).toHaveCSS('stroke-dashoffset', '0px')
      await expect(page.locator('html')).toHaveCSS('color-scheme', theme)
      expect(
        await page.locator('html').evaluate((element) => element.scrollWidth),
      ).toBeLessThanOrEqual(width)
      const ids = await page
        .locator('[data-testid]')
        .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
      expect(new Set(ids).size).toBe(ids.length)
      expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
      for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
      await page.screenshot({
        path: `/private/tmp/vue-orbit-scroll-top-${width}-${theme}-${testInfo.project.name}.png`,
      })
      await scrollToFraction(page, 0.5)
      await expect
        .poll(async () => Number(await progress.getAttribute('aria-valuenow')))
        .toBeGreaterThanOrEqual(49)
      // Simulate content arriving below the reading position, without a backend.
      await page
        .getByTestId('vue-orbit-navigation-content')
        .evaluate((element) => (element.style.paddingBottom = '1000px'))
      await expect
        .poll(async () => Number(await progress.getAttribute('aria-valuenow')))
        .toBeLessThan(49)
      await scrollToFraction(page, 1)
      await expect(progress).toHaveAttribute('aria-valuenow', '100')
      await button.click()
      await expect.poll(() => scrollPosition(page)).toBe(0)
      await expect(button).toBeHidden()
      await page
        .getByTestId('vue-orbit-navigation-content')
        .evaluate((element) => element.style.removeProperty('padding-bottom'))
      await page.setViewportSize({ width, height: 760 })
      await scrollToFraction(page, 1)
      await expect(progress).toHaveAttribute('aria-valuenow', '100')
      await button.focus()
      await button.press('Enter')
      await expect.poll(() => scrollPosition(page)).toBe(0)
      await expect(button).toBeHidden()
      await page.getByTestId('vue-orbit-preferences-header-language-trigger').click()
      await page
        .getByTestId(`vue-orbit-preferences-header-language-${theme === 'dark' ? 'en' : 'es'}`)
        .click()
      await scrollToFraction(page, 0.5)
      await expect(button).toHaveAccessibleName(theme === 'dark' ? 'Back to top' : 'Volver arriba')
      await expect(progress).toHaveAccessibleName(
        theme === 'dark' ? 'Scroll progress' : 'Progreso de desplazamiento',
      )
      await page.getByTestId('vue-orbit-navigation-about').click()
      await expect.poll(() => scrollPosition(page)).toBe(0)
      await expect(button).toBeHidden()
    })
  }
}
