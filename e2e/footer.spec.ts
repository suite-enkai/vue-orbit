import { test, expect } from '@playwright/test'

for (const width of [390, 1440]) {
  for (const theme of ['light', 'dark']) {
    test(`chamada do rodapé em ${width}px no tema ${theme}`, async ({
      page,
      context,
    }, testInfo) => {
      await page.setViewportSize({ width, height: 900 })
      await page.addInitScript((mode) => localStorage.setItem('theme.mode', mode), theme)
      await context.route('https://github.com/suite-enkai/vue-orbit', (route) =>
        route.fulfill({ contentType: 'text/html', body: '<h1>Repository destination</h1>' }),
      )
      await page.goto('/')
      const callout = page.getByTestId('vue-orbit-footer-callout')
      await callout.scrollIntoViewIfNeeded()
      await expect(callout).toHaveRole('region')
      await expect(callout).toHaveCSS('border-top-width', '0px')
      await expect(callout).toHaveAccessibleName('Sua próxima grande ideia começa aqui.')
      await expect(page.locator('html')).toHaveCSS('color-scheme', theme)
      await expect(page.getByTestId('vue-orbit-footer-github')).toHaveAccessibleName(
        'Começar meu projeto',
      )
      expect(
        await page.locator('html').evaluate((element) => element.scrollWidth),
      ).toBeLessThanOrEqual(width)
      const ids = await page
        .locator('[data-testid]')
        .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
      expect(new Set(ids).size).toBe(ids.length)
      expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
      for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
      for (const id of ids.filter((id) => id.startsWith('vue-orbit-footer-link-'))) {
        const link = page.getByTestId(id)
        await expect(link.locator('svg[aria-hidden="true"]')).not.toHaveCount(0)
      }
      await page.getByTestId('vue-orbit-footer-bar').screenshot({
        path: `/private/tmp/vue-orbit-footer-links-${width}-${theme}-${testInfo.project.name}.png`,
      })
      await callout.screenshot({
        path: `/private/tmp/vue-orbit-callout-${width}-${theme}-${testInfo.project.name}.png`,
      })
      await page
        .locator('html')
        .evaluate((element) => element.style.setProperty('--primary', 'rgb(100, 40, 150)'))
      await expect(callout).toHaveCSS('background-color', 'rgb(100, 40, 150)')
      for (const id of ['vue-orbit-footer-github', 'vue-orbit-footer-link-explore-github']) {
        const github = page.getByTestId(id)
        await expect(github).toHaveAttribute('target', '_blank')
        await expect(github).toHaveAttribute('rel', 'noopener noreferrer')
        const popupPromise = page.waitForEvent('popup')
        await github.focus()
        await github.press('Enter')
        const popup = await popupPromise
        try {
          await expect(popup).toHaveURL('https://github.com/suite-enkai/vue-orbit')
          await expect(popup.getByRole('heading', { name: 'Repository destination' })).toBeVisible()
          await expect(page.getByTestId('vue-orbit-home-title')).toBeVisible()
        } finally {
          await popup.close()
        }
      }
      await page.goto('/#/about')
      await expect(page.getByTestId('vue-orbit-footer-github')).toHaveCount(0)
      await expect(page.getByTestId('vue-orbit-footer-link-explore-github')).toHaveAccessibleName(
        'GitHub',
      )
    })
  }
}
