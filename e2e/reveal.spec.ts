import { test, expect } from '@playwright/test'
import { dashboardData } from '../src/mocks/demo/data.js'

for (const width of [1440, 375]) {
  test(`Demo: revela blocos ao rolar e mantém estado em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.route('**/demo/dashboard', (route) => route.fulfill({ json: dashboardData }))
    await page.goto('/#/demo')
    const last = page.getByTestId('vue-orbit-demo-reveal-onboarding')
    await expect(last).toHaveAttribute('aria-busy', 'true')
    await expect(page.getByTestId('vue-orbit-demo-reveal-onboarding-skeleton')).toHaveCSS(
      'opacity',
      '1',
    )
    await expect(page.getByTestId('vue-orbit-demo-reveal-onboarding-content')).toHaveAttribute(
      'inert',
    )
    const height = await last.evaluate((element) => element.getBoundingClientRect().height)
    const ids = await page
      .locator('[data-testid]')
      .evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')!))
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) await expect(page.getByTestId(id)).toHaveCount(1)
    for (const region of [
      'metric-employees',
      'metric-vacancies',
      'metric-hires',
      'metric-retention',
      'chart',
      'pipeline',
      'candidates',
      'team',
      'jobs',
      'agenda',
      'onboarding',
    ]) {
      await page.getByTestId(`vue-orbit-demo-reveal-${region}`).scrollIntoViewIfNeeded()
      await expect(page.getByTestId(`vue-orbit-demo-reveal-${region}`)).toHaveAttribute(
        'aria-busy',
        'false',
      )
      await expect(page.getByTestId(`vue-orbit-demo-reveal-${region}-content`)).toHaveCSS(
        'opacity',
        '1',
      )
      await expect(page.getByTestId(`vue-orbit-demo-reveal-${region}-skeleton`)).toHaveCSS(
        'opacity',
        '0',
      )
    }
    expect(await last.evaluate((element) => element.getBoundingClientRect().height)).toBeCloseTo(
      height,
      0,
    )
    await page.getByTestId('vue-orbit-demo-reveal-candidates').scrollIntoViewIfNeeded()
    await page.getByTestId('vue-orbit-candidates-dashboard-search').fill('Ana')
    await last.scrollIntoViewIfNeeded()
    await page.getByTestId('vue-orbit-demo-reveal-candidates').scrollIntoViewIfNeeded()
    await expect(page.getByTestId('vue-orbit-candidates-dashboard-search')).toHaveValue('Ana')
    await expect(last).toHaveAttribute('aria-busy', 'false')
  })
}

test('Demo: sequencia a revelação dos 6 blocos iniciais na ordem visual', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const events: Array<{ region: string; time: number }> = []
  await page.exposeFunction('recordDemoReveal', (region: string, time: number) => {
    if (!events.some((entry) => entry.region === region)) {
      events.push({ region, time })
    }
  })
  await page.addInitScript(`
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        const element = mutation.target
        if (!(element instanceof HTMLElement)) continue
        const testId = element.getAttribute('data-testid')
        if (!testId || !testId.startsWith('vue-orbit-demo-reveal-')) continue
        if (testId.endsWith('-content') || testId.endsWith('-skeleton')) continue
        if (element.getAttribute('aria-busy') === 'false') {
          window.recordDemoReveal(testId.slice('vue-orbit-demo-reveal-'.length), performance.now())
        }
      }
    })
    observer.observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ['aria-busy'],
    })
  `)
  await page.route('**/demo/dashboard', (route) => route.fulfill({ json: dashboardData }))
  await page.goto('/#/demo')

  const expectedOrder = [
    'metric-employees',
    'metric-vacancies',
    'metric-hires',
    'metric-retention',
    'chart',
    'pipeline',
  ]
  for (const region of expectedOrder) {
    await expect(page.getByTestId(`vue-orbit-demo-reveal-${region}`)).toHaveAttribute(
      'aria-busy',
      'false',
    )
    await expect(page.getByTestId(`vue-orbit-demo-reveal-${region}-content`)).toHaveCSS(
      'opacity',
      '1',
    )
  }
  await expect(page.getByTestId('vue-orbit-dashboard-metric-employees')).toContainText('262')
  await expect(page.getByTestId('vue-orbit-dashboard-metric-retention')).toContainText('96,6%')

  const aboveFold = events.filter((entry) => expectedOrder.includes(entry.region))
  expect(aboveFold.map((entry) => entry.region)).toEqual(expectedOrder)
  expect(aboveFold[aboveFold.length - 1]!.time - aboveFold[0]!.time).toBeGreaterThanOrEqual(350)
})
