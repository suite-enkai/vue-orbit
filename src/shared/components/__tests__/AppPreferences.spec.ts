import { getByTestId } from '@/test-utils/selectors'
import { mount, flushPromises } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import AppPreferences from '../AppPreferences/AppPreferences.vue'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'

let cleanup: (() => void) | undefined

beforeEach(() => {
  localStorage.clear()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

afterEach(() => {
  cleanup?.()
  document.body.innerHTML = ''
  document.documentElement.className = ''
  localStorage.clear()
  vi.unstubAllGlobals()
})

function render() {
  const i18n = createI18n({ legacy: false, locale: 'pt-BR', messages: { 'pt-BR': ptBR, en, es } })
  const wrapper = mount(AppPreferences, {
    props: { testScope: 'test' },
    attachTo: document.body,
    global: { plugins: [i18n] },
  })
  cleanup = () => wrapper.unmount()
  return { wrapper, i18n }
}

async function openMenu(button: ReturnType<ReturnType<typeof mount>['get']>) {
  await button.trigger('keydown', { key: 'Enter' })
  await flushPromises()
}

describe('AppPreferences', () => {
  it('seleciona um idioma e atualiza rótulos e indicador', async () => {
    const { wrapper, i18n } = render()
    const trigger = getByTestId('vue-orbit-preferences-test-language-trigger', wrapper.element)
    await openMenu(trigger)
    const options = ['pt-br', 'en', 'es'].map((locale) =>
      getByTestId(`vue-orbit-preferences-test-language-${locale}`),
    )
    expect(options).toHaveLength(3)
    expect(options.map((option) => option.attributes('role'))).toEqual([
      'menuitemradio',
      'menuitemradio',
      'menuitemradio',
    ])
    expect(
      getByTestId('vue-orbit-preferences-test-language-pt-br').attributes('aria-checked'),
    ).toBe('true')
    await getByTestId('vue-orbit-preferences-test-language-en').trigger('click')
    await flushPromises()
    expect(i18n.global.locale.value).toBe('en')
    expect(getByTestId('vue-orbit-preferences-test-language-trigger', wrapper.element).text()).toBe(
      'EN',
    )
  })

  it('oferece três temas e salva a seleção', async () => {
    const { wrapper } = render()
    await openMenu(getByTestId('vue-orbit-preferences-test-theme-trigger', wrapper.element))
    const options = ['light', 'dark', 'auto'].map((theme) =>
      getByTestId(`vue-orbit-preferences-test-theme-${theme}`),
    )
    expect(options.map((item) => item.attributes('aria-label'))).toEqual([
      'Claro',
      'Escuro',
      'Sistema',
    ])
    expect(getByTestId('vue-orbit-preferences-test-theme-auto').attributes('aria-checked')).toBe(
      'true',
    )
    await getByTestId('vue-orbit-preferences-test-theme-dark').trigger('click')
    await flushPromises()
    expect(localStorage.getItem('theme.mode')).toBe('dark')
    expect(
      getByTestId('vue-orbit-preferences-test-theme-trigger', wrapper.element).attributes(
        'aria-label',
      ),
    ).toBe('Selecionar aparência: Escuro')
  })

  it('suporta modo embutido e aplica fallback para idioma ou tema desconhecidos', async () => {
    const i18n = createI18n({
      legacy: false,
      locale: 'fr',
      fallbackLocale: 'pt-BR',
      messages: { 'pt-BR': ptBR, en, es, fr: ptBR },
    })
    const wrapper = mount(AppPreferences, {
      props: { testScope: 'embedded', embedded: true },
      attachTo: document.body,
      global: { plugins: [i18n] },
    })
    cleanup = () => wrapper.unmount()
    expect(
      getByTestId('vue-orbit-preferences-embedded-language-trigger', wrapper.element).element
        .tagName,
    ).toBe('BUTTON')
    expect(
      getByTestId('vue-orbit-preferences-embedded-language-trigger', wrapper.element).text(),
    ).toBe('PT')
    localStorage.setItem('theme.mode', 'custom')
    await flushPromises()
    expect(
      getByTestId('vue-orbit-preferences-embedded-theme-trigger', wrapper.element).exists(),
    ).toBe(true)
  })
})
