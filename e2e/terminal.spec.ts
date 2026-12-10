import { test, expect } from '@playwright/test'
import { installationSteps } from '../src/features/Maintenance/data/installation.js'

for (const width of [1440, 375]) {
  test(`Terminal: copia comandos e recupera falha em ${width}px (clipboard simulado)`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 })
    // Contrato determinístico da API: valida UI e texto enviado, sem alterar o clipboard do desktop.
    await page.addInitScript(() => {
      let value = ''
      let fail = true
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            if (text === 'vp env doctor' && fail) {
              fail = false
              throw new Error('permission denied')
            }
            value = text
          },
          readText: async () => value,
        },
      })
    })
    await page.goto('/#/maintenance')
    const root = page.getByTestId('vue-orbit-maintenance-page')
    for (const step of installationSteps) {
      for (const platform of ['unix', 'windows', 'verify'] as const) {
        const scope = `maintenance-install-${step.id}-${platform}`
        const copy = page.getByTestId(`vue-orbit-terminal-${scope}-copy`)
        await copy.press('Enter')
        await expect(page.getByTestId(`vue-orbit-terminal-${scope}-status`)).toHaveText(
          'Copiado para a área de transferência.',
        )
        expect(
          await root.evaluate((element) =>
            element.ownerDocument.defaultView!.navigator.clipboard.readText(),
          ),
        ).toBe(step[platform])
      }
    }
    await expect(page.getByTestId('vue-orbit-terminal-maintenance-setup-status')).toBeEmpty()
    await page.getByTestId('vue-orbit-terminal-maintenance-setup-copy').click()
    expect(
      await root.evaluate((element) =>
        element.ownerDocument.defaultView!.navigator.clipboard.readText(),
      ),
    ).toBe('vp install\ncp .env.example .env\nvp dev')
    await page.getByTestId('vue-orbit-terminal-maintenance-example-service-copy').click()
    const copied = await root.evaluate((element) =>
      element.ownerDocument.defaultView!.navigator.clipboard.readText(),
    )
    await expect(
      page.getByTestId('vue-orbit-terminal-maintenance-example-service-content'),
    ).toHaveText(copied)
    await page.getByTestId('vue-orbit-maintenance-toggle-diagnostics').press('Enter')
    const doctor = page.getByTestId(
      'vue-orbit-terminal-maintenance-command-diagnostics-doctor-copy',
    )
    const status = page.getByTestId(
      'vue-orbit-terminal-maintenance-command-diagnostics-doctor-status',
    )
    await doctor.click()
    await expect(status).toContainText('Não foi possível copiar.')
    await doctor.click()
    await expect(status).toHaveText('Copiado para a área de transferência.')
    expect(
      await root.evaluate((element) =>
        element.ownerDocument.defaultView!.navigator.clipboard.readText(),
      ),
    ).toBe('vp env doctor')
    const ids = await page
      .locator('[data-testid]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
    expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
    expect(
      await page.locator('html').evaluate((element) => element.scrollWidth),
    ).toBeLessThanOrEqual(width)
  })
}
