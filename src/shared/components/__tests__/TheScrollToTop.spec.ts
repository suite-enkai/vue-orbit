import { mount, flushPromises } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createI18n } from 'vue-i18n'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { auditTestIds, getByTestId } from '@/test-utils/selectors'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'
import { TheScrollToTop } from '../TheScrollToTop'

const reducedMotion = await vi.hoisted(async () => (await import('vue')).ref(false))
vi.mock('motion-v', () => ({ useReducedMotion: () => reducedMotion }))

const messages = { 'pt-BR': ptBR, en, es }
let height = 2400
let viewport = 400
let top = 0
let resizeCallback: ResizeObserverCallback
let wrapper: ReturnType<typeof mount>
const scrollTo = vi.fn<typeof window.scrollTo>()

function render(locale: keyof typeof messages = 'pt-BR') {
  wrapper = mount(TheScrollToTop, {
    global: { plugins: [createI18n({ legacy: false, locale, messages })] },
  })
  return wrapper
}
async function scroll(value: number) {
  top = value
  window.dispatchEvent(new Event('scroll'))
  await nextTick()
}

beforeEach(() => {
  height = 2400
  viewport = 400
  top = 0
  reducedMotion.value = false
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockImplementation(() => height)
  vi.spyOn(window, 'innerHeight', 'get').mockImplementation(() => viewport)
  vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => top)
  vi.stubGlobal('scrollTo', scrollTo)
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: ResizeObserverCallback) {
        resizeCallback = callback
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => {
  wrapper.unmount()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  scrollTo.mockReset()
})

describe('TheScrollToTop', () => {
  it('oculta no topo, acompanha a rolagem e completa o anel no fim', async () => {
    const root = render().element
    expect(getByTestId('vue-orbit-scroll-top', root).attributes('style')).toContain('display: none')
    await scroll(160)
    expect(getByTestId('vue-orbit-scroll-top', wrapper.element).attributes('style')).toContain(
      'display: none',
    )
    await scroll(1000)
    expect(
      getByTestId('vue-orbit-scroll-top-progress', wrapper.element).attributes('aria-valuenow'),
    ).toBe('50')
    expect(
      getByTestId('vue-orbit-scroll-top-ring', wrapper.element).attributes('stroke-dashoffset'),
    ).toBe('50')
    auditTestIds(wrapper.element)
    await scroll(1999.5)
    expect(
      getByTestId('vue-orbit-scroll-top-progress', wrapper.element).attributes('aria-valuenow'),
    ).toBe('100')
    expect(
      getByTestId('vue-orbit-scroll-top-ring', wrapper.element).attributes('stroke-dashoffset'),
    ).toBe('0')
    await scroll(2200)
    expect(
      getByTestId('vue-orbit-scroll-top-progress', wrapper.element).attributes('aria-valuenow'),
    ).toBe('100')
    await scroll(-20)
    expect(getByTestId('vue-orbit-scroll-top', wrapper.element).attributes('style')).toContain(
      'display: none',
    )
  })

  it('recalcula ao mudar a altura do conteúdo ou viewport e trata páginas sem rolagem', async () => {
    top = 1000
    render()
    await flushPromises()
    expect(
      getByTestId('vue-orbit-scroll-top-progress', wrapper.element).attributes('aria-valuenow'),
    ).toBe('50')
    height = 4400
    resizeCallback([], {} as ResizeObserver)
    await nextTick()
    expect(
      getByTestId('vue-orbit-scroll-top-progress', wrapper.element).attributes('aria-valuenow'),
    ).toBe('25')
    viewport = 2400
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(
      getByTestId('vue-orbit-scroll-top-progress', wrapper.element).attributes('aria-valuenow'),
    ).toBe('50')
    viewport = 5000
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(getByTestId('vue-orbit-scroll-top', wrapper.element).attributes('style')).toContain(
      'display: none',
    )
  })

  it.each(['pt-BR', 'en', 'es'] as const)(
    'traduz o controle e adapta o retorno ao movimento reduzido em %s',
    async (locale) => {
      top = 1000
      render(locale)
      await nextTick()
      const button = getByTestId('vue-orbit-scroll-top-button', wrapper.element)
      expect(button.attributes('aria-label')).toBe(messages[locale].nav.backToTop)
      expect(
        getByTestId('vue-orbit-scroll-top-progress', wrapper.element).attributes('aria-label'),
      ).toBe(messages[locale].nav.scrollProgress)
      await button.trigger('click')
      expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'smooth' })
      reducedMotion.value = true
      await button.trigger('click')
      expect(scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'instant' })
    },
  )
})
