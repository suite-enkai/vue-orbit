import { test, expect, type Page } from '@playwright/test'

async function scrollToFraction(page: Page, fraction: number) {
  await page.getByTestId('vue-orbit-footer').evaluate((element, fraction) => {
    const view = element.ownerDocument.defaultView!
    view.scrollTo({
      top: (element.ownerDocument.documentElement.scrollHeight - view.innerHeight) * fraction,
      behavior: 'instant',
    })
  }, fraction)
}

for (const width of [390, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`easter egg do rodapé em ${width}px e ${theme}`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 })
      await page.emulateMedia({ reducedMotion: width === 390 ? 'reduce' : 'no-preference' })
      await page.addInitScript((mode) => localStorage.setItem('theme.mode', mode), theme)
      await page.goto('/')
      await expect(page.getByTestId('vue-orbit-home-page')).toHaveCSS('opacity', '1')
      const wordmark = page.getByTestId('vue-orbit-footer-wordmark')
      const fill = page.getByTestId('vue-orbit-footer-wordmark-fill')
      const sunset = page.getByTestId('vue-orbit-footer-wordmark-sunset')
      await expect(wordmark).toHaveAttribute('data-fill', '0')
      await expect(wordmark).toHaveAttribute('aria-hidden', 'true')
      await scrollToFraction(page, 0.5)
      await page.mouse.move(width / 2, 450)
      const beforeWheel = await page
        .getByTestId('vue-orbit-footer')
        .evaluate((element) => element.ownerDocument.defaultView!.scrollY)
      await page.mouse.wheel(0, 120)
      await expect
        .poll(() =>
          page
            .getByTestId('vue-orbit-footer')
            .evaluate((element) => element.ownerDocument.defaultView!.scrollY),
        )
        .toBeGreaterThan(beforeWheel)
      await expect(page.getByTestId('vue-orbit-scroll-top-button')).toBeVisible()
      await expect(wordmark).toHaveAttribute('data-fill', '0')
      await expect(wordmark).toHaveAttribute('data-transformation', '0')
      await scrollToFraction(page, 1)
      await expect(page.getByTestId('vue-orbit-scroll-top-progress')).toHaveAttribute(
        'aria-valuenow',
        '100',
      )
      await page.mouse.move(width / 2, 750)
      await page.mouse.wheel(0, 240)
      await expect(wordmark).toHaveAttribute('data-fill', '20')
      await expect(fill).toHaveCSS('clip-path', 'inset(66% 0px 0px)')
      await wordmark.screenshot({
        path: `/private/tmp/vue-orbit-easter-egg-partial-${width}-${theme}-${testInfo.project.name}.png`,
      })
      await expect(sunset).toHaveCSS('opacity', '0')
      await page.mouse.wheel(0, 360)
      await expect(wordmark).toHaveAttribute('data-fill', '50')
      await expect(wordmark).toHaveAttribute('data-transformation', '0')
      await expect(sunset).toHaveCSS('opacity', '0')
      await page.mouse.wheel(0, 300)
      await expect(wordmark).toHaveAttribute('data-fill', '75')
      await expect(wordmark).toHaveAttribute('data-transformation', '50')
      await expect(sunset).toHaveCSS('opacity', '0.5')
      await wordmark.screenshot({
        path: `/private/tmp/vue-orbit-easter-egg-sunset-75-${width}-${theme}-${testInfo.project.name}.png`,
      })
      await page.mouse.wheel(0, 300)
      await expect(wordmark).toHaveAttribute('data-fill', '100')
      await expect(wordmark).toHaveAttribute('data-transformation', '100')
      await expect(sunset).toHaveCSS('opacity', '1')
      const lettersBox = await fill.boundingBox()
      const regionBox = await wordmark.boundingBox()
      expect(lettersBox).not.toBeNull()
      expect(regionBox).not.toBeNull()
      expect(lettersBox!.y).toBeGreaterThanOrEqual(regionBox!.y)
      expect(lettersBox!.y + lettersBox!.height).toBeGreaterThan(regionBox!.y + regionBox!.height)
      await expect(fill).toHaveCSS('clip-path', 'none')
      await expect(sunset).toHaveCSS('clip-path', 'none')
      await wordmark.screenshot({
        path: `/private/tmp/vue-orbit-wordmark-contour-${width}-${theme}-${testInfo.project.name}.png`,
      })
      await page.screenshot({
        path: `/private/tmp/vue-orbit-easter-egg-full-${width}-${theme}-${testInfo.project.name}.png`,
      })
      const ids = await page
        .locator('[data-testid]')
        .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
      expect(new Set(ids).size).toBe(ids.length)
      expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
      for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
      await page.mouse.wheel(0, -120)
      await expect(wordmark).toHaveAttribute('data-fill', '0')
      await expect(wordmark).toHaveAttribute('data-transformation', '0')
      await scrollToFraction(page, 1)
      await page.mouse.wheel(0, 1200)
      await expect(wordmark).toHaveAttribute('data-fill', '100')
      await page.getByTestId('vue-orbit-scroll-top-button').click()
      await expect(wordmark).toHaveAttribute('data-fill', '0')
      await expect(page.getByTestId('vue-orbit-scroll-top-button')).toBeHidden()
      await scrollToFraction(page, 1)
      await expect(page.getByTestId('vue-orbit-scroll-top-progress')).toHaveAttribute(
        'aria-valuenow',
        '100',
      )
      await page.mouse.wheel(0, 1200)
      await expect(wordmark).toHaveAttribute('data-fill', '100')
      await page.getByTestId('vue-orbit-navigation-about').click()
      await expect(wordmark).toHaveAttribute('data-fill', '0')
    })
  }
}
