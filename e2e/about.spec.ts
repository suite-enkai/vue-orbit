import { test, expect } from '@playwright/test'
import ptBR from '../src/shared/plugins/i18n/pt-BR.json' with { type: 'json' }
import en from '../src/shared/plugins/i18n/en-US.json' with { type: 'json' }
import es from '../src/shared/plugins/i18n/es-ES.json' with { type: 'json' }

test('apresenta autoria, Suite enkai e proposta aberta nos três idiomas', async ({ page }) => {
  await page.goto('/')
  await page.getByTestId('vue-orbit-home-about').click()
  await expect(page).toHaveURL(/#\/about$/)

  for (const [locale, messages] of Object.entries({ 'pt-BR': ptBR, en, es })) {
    await page.getByTestId('vue-orbit-preferences-header-language-trigger').click()
    await page.getByTestId(`vue-orbit-preferences-header-language-${locale.toLowerCase()}`).click()
    await expect(page.getByTestId('vue-orbit-preferences-header-language-menu')).toHaveCount(0)
    await expect(page.getByTestId('vue-orbit-about-description')).toHaveText(
      messages.about.description,
    )
    await expect(page.getByTestId('vue-orbit-about-author')).toHaveText(messages.about.author)
    const link = page.getByTestId('vue-orbit-about-enkai-link')
    await expect(link).toHaveRole('link')
    await expect(link).toHaveAccessibleName(messages.about.enkaiLink)
    await expect(link).toHaveAttribute('href', 'https://enkai.cc')

    await expect(page.getByTestId('vue-orbit-about-token-primary')).toContainText(
      messages.about.palette.primary,
    )
    await expect(page.getByTestId('vue-orbit-about-theme-preview')).toContainText(
      messages.about.colorGuide.previewTitle,
    )

    const ids = await page
      .locator('[data-testid]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
    expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
  }

  await page.reload()
  await expect(page.getByTestId('vue-orbit-about-author')).toHaveText(es.about.author)
  await page.getByTestId('vue-orbit-about-explore').click()
  await expect(page).toHaveURL(/#\/demo$/)
})

for (const width of [390, 1440]) {
  test(`explica cores e aplica temas reais em ${width}px`, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    await page.goto('/#/about')
    const preview = page.getByTestId('vue-orbit-about-theme-preview')
    const sample = page.getByTestId('vue-orbit-about-variant-default')
    await page.getByTestId('vue-orbit-about-theme-light').click()
    await expect(page.getByTestId('vue-orbit-about-theme-light')).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    const lightCard = await preview.evaluate(
      (el) => el.ownerDocument.defaultView!.getComputedStyle(el).backgroundColor,
    )
    const lightPrimary = await sample.evaluate(
      (el) => el.ownerDocument.defaultView!.getComputedStyle(el).backgroundColor,
    )

    await page.getByTestId('vue-orbit-about-theme-dark').focus()
    await page.keyboard.press('Enter')
    await expect(page.getByTestId('vue-orbit-about-theme-dark')).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(preview).not.toHaveCSS('background-color', lightCard)
    await expect(sample).not.toHaveCSS('background-color', lightPrimary)
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
    await expect(page.getByTestId('vue-orbit-about-theme-dark')).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await page.reload()
    await expect(page.getByTestId('vue-orbit-about-theme-dark')).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(preview).not.toHaveCSS('background-color', lightCard)

    for (const mode of ['light', 'dark'] as const) {
      await page.getByTestId(`vue-orbit-about-theme-${mode}`).click()
      await expect(page.getByTestId(`vue-orbit-about-theme-${mode}`)).toHaveAttribute(
        'aria-pressed',
        'true',
      )
      for (const tone of [
        '50',
        '100',
        '200',
        '300',
        '400',
        '500',
        '600',
        '700',
        '800',
        '900',
        '950',
      ]) {
        await expect(page.getByTestId(`vue-orbit-about-tone-${tone}`)).toHaveCount(1)
      }
      for (const token of ['primary', 'secondary', 'accent', 'background', 'card', 'muted']) {
        await expect(page.getByTestId(`vue-orbit-about-token-${token}`)).toHaveCount(1)
      }
      await expect(page.getByTestId('vue-orbit-about-variant-outline')).toBeVisible()
      const layout = await page
        .locator('html')
        .evaluate((el) => ({ width: el.clientWidth, content: el.scrollWidth }))
      expect(layout.content).toBeLessThanOrEqual(layout.width)
      await page.getByTestId('vue-orbit-about-design-title').scrollIntoViewIfNeeded()
      await page.screenshot({
        path: `/private/tmp/vue-orbit-about-${width}-${mode}-${testInfo.project.name}.png`,
        fullPage: true,
      })
    }

    await page.getByTestId('vue-orbit-about-theme-auto').click()
    await expect(preview).toHaveCSS('background-color', lightCard)
    await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' })
    await expect(preview).not.toHaveCSS('background-color', lightCard)
    await expect(page.getByTestId('vue-orbit-about-theme-auto')).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await page.getByTestId('vue-orbit-preferences-header-theme-trigger').click()
    await expect(page.getByTestId('vue-orbit-preferences-header-theme-auto')).toHaveAttribute(
      'aria-checked',
      'true',
    )
    const ids = await page
      .locator('[data-testid]')
      .evaluateAll((elements) => elements.map((el) => el.getAttribute('data-testid')!))
    expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
  })
}
