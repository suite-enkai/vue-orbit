import { getByTestId } from '@/test-utils/selectors'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { afterEach, beforeEach, describe, expect, it } from 'vite-plus/test'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'
import AboutHomeView from '../AboutHomeView.vue'

enableAutoUnmount(afterEach)
beforeEach(() => {
  localStorage.clear()
})
afterEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
  document.documentElement.style.colorScheme = ''
})

const messages = { 'pt-BR': ptBR, en, es }

function render(locale: keyof typeof messages = 'pt-BR') {
  const i18n = createI18n({ legacy: false, locale, messages })
  const wrapper = mount(AboutHomeView, {
    global: {
      plugins: [i18n],
      stubs: { RouterLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } },
    },
  })
  return { wrapper, i18n }
}

describe('AboutHomeView', () => {
  it('aplica e persiste a preferência pelos controles da prévia', async () => {
    const { wrapper } = render()
    for (const mode of ['light', 'dark', 'auto']) {
      const control = getByTestId(`vue-orbit-about-theme-${mode}`, wrapper.element)
      await control.trigger('click')
      expect(control.attributes('aria-pressed')).toBe('true')
      expect(localStorage.getItem('theme.mode')).toBe(mode)
    }
  })

  it('apresenta projeto, design system, contexto de IA e acesso à Demo', () => {
    const { wrapper } = render()
    expect(getByTestId('vue-orbit-about-title', wrapper.element).element.tagName).toBe('H1')
    expect(getByTestId('vue-orbit-about-title', wrapper.element).text()).toBe('Sobre')
    expect(getByTestId('vue-orbit-about-project-title', wrapper.element).text()).toContain(
      'explica suas escolhas',
    )
    expect(getByTestId('vue-orbit-about-design-title', wrapper.element).text()).toContain(
      'Design system',
    )
    expect(getByTestId('vue-orbit-about-ai-title', wrapper.element).text()).toContain(
      'assistentes de IA',
    )
    expect(getByTestId('vue-orbit-about-page', wrapper.element).text()).toContain('AGENTS.md')
    expect(getByTestId('vue-orbit-about-page', wrapper.element).text()).toContain(
      'src/features/README.md',
    )
    expect(getByTestId('vue-orbit-about-page', wrapper.element).text()).toContain(
      'src/assets/style.css',
    )
    expect(getByTestId('vue-orbit-about-explore', wrapper.element).text()).toBe('Abrir a Demo')
  })

  it.each(['pt-BR', 'en', 'es'] as const)('traduz o conteúdo em %s', (locale) => {
    const { wrapper } = render(locale)
    expect(getByTestId('vue-orbit-about-title', wrapper.element).text()).toBe(
      messages[locale].about.title,
    )
    expect(getByTestId('vue-orbit-about-page', wrapper.element).text()).not.toContain('about.')
    expect(getByTestId('vue-orbit-about-description', wrapper.element).text()).toBe(
      messages[locale].about.description,
    )
    expect(getByTestId('vue-orbit-about-description', wrapper.element).text()).toContain(
      'Suite enkai',
    )
    expect(getByTestId('vue-orbit-about-author', wrapper.element).text()).toBe(
      messages[locale].about.author,
    )
    expect(getByTestId('vue-orbit-about-author', wrapper.element).text()).toContain(
      'Eduardo R. Cunha',
    )
    const link = getByTestId('vue-orbit-about-enkai-link', wrapper.element)
    expect(link.attributes('href')).toBe('https://enkai.cc')
    expect(link.text()).toBe(messages[locale].about.enkaiLink)
    expect(wrapper.text()).toContain(messages[locale].about.colorGuide.scaleTitle)
    expect(wrapper.text()).toContain(messages[locale].about.colorGuide.shadcnTitle)
    for (const variant of ['default', 'secondary', 'outline'] as const) {
      const sample = getByTestId(`vue-orbit-about-variant-${variant}`, wrapper.element)
      expect(sample.element.tagName).toBe('SPAN')
      expect(sample.text()).toBe(messages[locale].about.colorGuide.variants[variant])
    }
    const ids = [...wrapper.element.querySelectorAll('[data-testid]')].map((el) =>
      el.getAttribute('data-testid'),
    )
    expect(new Set(ids).size).toBe(ids.length)
  })
})
