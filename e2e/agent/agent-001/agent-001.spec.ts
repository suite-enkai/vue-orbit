import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import ptBR from '../../../src/shared/plugins/i18n/pt-BR.json' with { type: 'json' }
import en from '../../../src/shared/plugins/i18n/en-US.json' with { type: 'json' }
import es from '../../../src/shared/plugins/i18n/es-ES.json' with { type: 'json' }

const skillIds = [
  'code-review',
  'release-checklist',
  'vue-packages',
  'component-definition',
  'color-mode',
  'tailwind-styling',
  'component-unit-tests',
  'screen-e2e-tests',
]

for (const width of [1440, 375]) {
  test(`agent-001: configurações, instruções e downloads em ${width}px`, async ({
    page,
  }, testInfo) => {
    await page.setViewportSize({ width, height: 900 })
    // Valida o contrato da cópia sem modificar o clipboard real do desktop.
    await page.addInitScript(() => {
      let value = ''
      let fail = true
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: async (text: string) => {
            if (fail) {
              fail = false
              throw new Error('permission denied')
            }
            value = text
          },
          readText: async () => value,
        },
      })
    })
    await page.goto('/')
    await page.getByTestId('vue-orbit-navigation-agent').click()
    await expect(page).toHaveURL(/#\/agent$/)
    await expect(page).toHaveTitle('Agente · Vue Orbit')
    await expect(page.getByTestId('vue-orbit-navigation-agent')).toHaveAttribute(
      'aria-current',
      'page',
    )
    await page.getByTestId('vue-orbit-navigation-packages').focus()
    await page
      .getByTestId('vue-orbit-navigation-packages')
      .press(
        process.platform === 'darwin' && testInfo.project.name === 'webkit' ? 'Alt+Tab' : 'Tab',
      )
    await expect(page.getByTestId('vue-orbit-navigation-agent')).toBeFocused()
    await expect(page.getByTestId('vue-orbit-agent-project-instructions')).toContainText(
      'AGENTS.md',
    )

    const firstToggle = page.getByTestId('vue-orbit-agent-skill-toggle-code-review')
    await firstToggle.press('Enter')
    await page.getByTestId('vue-orbit-terminal-agent-skill-code-review-copy').press('Enter')
    await expect(page.getByTestId('vue-orbit-terminal-agent-skill-code-review-status')).toHaveText(
      ptBR.terminal.error,
    )
    await expect(
      page.getByTestId('vue-orbit-terminal-agent-skill-release-checklist-status'),
    ).toBeEmpty()
    await firstToggle.press('Enter')

    for (const id of skillIds) {
      const panel = page.getByTestId(`vue-orbit-agent-skill-${id}`)
      const toggle = page.getByTestId(`vue-orbit-agent-skill-toggle-${id}`)
      await expect(panel).not.toHaveAttribute('open')
      await toggle.press('Enter')
      await expect(panel).toHaveAttribute('open', '')
      const expected = await readFile(
        new URL(`../../../.agents/skills/${id}/SKILL.md`, import.meta.url),
        'utf8',
      )
      await expect(page.getByTestId(`vue-orbit-terminal-agent-skill-${id}-content`)).toHaveText(
        expected,
      )
      const copy = page.getByTestId(`vue-orbit-terminal-agent-skill-${id}-copy`)
      const status = page.getByTestId(`vue-orbit-terminal-agent-skill-${id}-status`)
      await expect(copy).toHaveRole('button')
      await expect(copy).toHaveAccessibleName(
        ptBR.terminal.copyLabel.replace(
          '{title}',
          ptBR.agent.skills[id as keyof typeof ptBR.agent.skills].title,
        ),
      )
      await copy.press('Enter')
      await expect(status).toHaveText(ptBR.terminal.success)
      expect(
        await page
          .getByTestId('vue-orbit-agent-page')
          .evaluate((element) => element.ownerDocument.defaultView!.navigator.clipboard.readText()),
      ).toBe(expected)
      const downloaded = page.waitForEvent('download')
      await page.getByTestId(`vue-orbit-agent-skill-download-${id}`).click()
      const download = await downloaded
      expect(download.suggestedFilename()).toBe('SKILL.md')
      expect(await download.failure()).toBeNull()
      expect(await readFile((await download.path())!, 'utf8')).toBe(expected)
    }

    await expect(page.getByTestId('vue-orbit-agent-page')).not.toContainText(
      /harness|Mastra|core\/agents/i,
    )
    await page.getByTestId('vue-orbit-agent-skill-toggle-code-review').scrollIntoViewIfNeeded()
    await page.screenshot({ path: testInfo.outputPath(`agent-instructions-${width}.png`) })

    for (const theme of ['light', 'dark']) {
      await page.getByTestId('vue-orbit-preferences-header-theme-trigger').click()
      await page.getByTestId(`vue-orbit-preferences-header-theme-${theme}`).click()
      await expect(page.getByTestId('vue-orbit-preferences-header-theme-menu')).toHaveCount(0)
      await expect(page.locator('html')).toHaveClass(theme === 'dark' ? /dark/ : /^(?!.*\bdark\b)/)
      await page.getByTestId('vue-orbit-agent-title').scrollIntoViewIfNeeded()
      await expect(page.getByTestId('vue-orbit-agent-page')).toHaveCSS('opacity', '1')
      await page.screenshot({ path: testInfo.outputPath(`agent-${theme}-${width}.png`) })
      expect(
        await page.locator('html').evaluate((element) => element.scrollWidth),
      ).toBeLessThanOrEqual(width)
    }

    for (const [locale, messages] of Object.entries({ en, es, 'pt-br': ptBR })) {
      await page.getByTestId('vue-orbit-preferences-header-language-trigger').click()
      await page.getByTestId(`vue-orbit-preferences-header-language-${locale}`).click()
      await expect(page.getByTestId('vue-orbit-preferences-header-language-menu')).toHaveCount(0)
      await expect(page.getByTestId('vue-orbit-agent-title')).toHaveText(messages.agent.title)
      await expect(page.getByTestId('vue-orbit-agent-skill-toggle-code-review')).toContainText(
        messages.agent.skills['code-review'].title,
      )
      const copy = page.getByTestId('vue-orbit-terminal-agent-skill-code-review-copy')
      await expect(copy).toHaveAccessibleName(
        messages.terminal.copyLabel.replace('{title}', messages.agent.skills['code-review'].title),
      )
      await copy.click()
      await expect(
        page.getByTestId('vue-orbit-terminal-agent-skill-code-review-status'),
      ).toHaveText(messages.terminal.success)
      const ids = await page
        .locator('[data-testid]')
        .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
      expect(ids.every((id) => /^vue-orbit-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))).toBe(true)
      expect(new Set(ids).size).toBe(ids.length)
      for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
    }
    await page.reload()
    await expect(page.getByTestId('vue-orbit-agent-title')).toHaveText('Agente')
    await expect(page.getByTestId('vue-orbit-agent-skill-code-review')).not.toHaveAttribute('open')
    await page.getByTestId('vue-orbit-navigation-about').click()
    await expect(page.getByTestId('vue-orbit-agent-page')).toHaveCount(0)
  })
}
