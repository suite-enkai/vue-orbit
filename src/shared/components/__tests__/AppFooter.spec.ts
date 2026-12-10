import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { describe, expect, it } from 'vite-plus/test'
import { auditTestIds, getByTestId, getAllByTestId, queryByTestId } from '@/test-utils/selectors'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'
import { AppFooter } from '../AppFooter'

const messages = { 'pt-BR': ptBR, en, es }

describe('AppFooter', () => {
  it.each(['pt-BR', 'en', 'es'] as const)(
    'traduz a chamada e oferece destinos reais em %s',
    (locale) => {
      const wrapper = mount(AppFooter, {
        props: { showCallout: true },
        global: {
          plugins: [createI18n({ legacy: false, locale, messages })],
          stubs: { RouterLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } },
        },
      })
      const root = wrapper.element
      expect(wrapper.text()).not.toContain('Eduardo R. Cunha')
      const enkai = getByTestId('vue-orbit-footer-enkai-link', root)
      expect(enkai.text()).toBe('Suite enkai · enkai.cc')
      expect(enkai.attributes('href')).toBe('https://enkai.cc')
      expect(getByTestId('vue-orbit-footer-cta-title', root).text()).toBe(
        messages[locale].footer.ctaTitle,
      )
      expect(getByTestId('vue-orbit-footer-github', root).attributes('href')).toBe(
        'https://github.com/suite-enkai/vue-orbit',
      )
      expect(getByTestId('vue-orbit-footer-github', root).text()).toBe(
        messages[locale].footer.ctaAction,
      )
      expect(getByTestId('vue-orbit-footer-brand', root).attributes('href')).toBe('/')
      expect(getByTestId('vue-orbit-footer-tagline', root).text()).toBe(
        messages[locale].app.tagline,
      )
      expect(getByTestId('vue-orbit-footer-copyright', root).text()).toContain(
        messages[locale].footer.rights,
      )
      expect(getAllByTestId(/^vue-orbit-footer-group-/, root)).toHaveLength(3)
      expect(getAllByTestId(/^vue-orbit-footer-link-/, root)).toHaveLength(10)
      expect(getByTestId('vue-orbit-footer-link-explore-demo', root).attributes('href')).toBe(
        '/demo',
      )
      expect(getByTestId('vue-orbit-footer-link-learn-guide', root).attributes('href')).toBe(
        '/maintenance',
      )
      expect(getByTestId('vue-orbit-footer-link-learn-vue', root).attributes('href')).toBe(
        'https://vuejs.org/guide/quick-start.html',
      )
      for (const id of ['vue-orbit-footer-github', 'vue-orbit-footer-link-explore-github']) {
        const github = getByTestId(id, root)
        expect(github.attributes('href')).toBe('https://github.com/suite-enkai/vue-orbit')
        expect(github.attributes('target')).toBe('_blank')
        expect(github.attributes('rel')).toBe('noopener noreferrer')
      }
      expect(getByTestId('vue-orbit-footer-link-explore-github', root).text()).toBe('GitHub')
      expect(wrapper.text()).not.toContain('footer.')
      auditTestIds(root)
      wrapper.unmount()
    },
  )
  it('oculta apenas a chamada fora da Home', () => {
    const wrapper = mount(AppFooter, {
      props: { showCallout: false },
      global: {
        plugins: [createI18n({ legacy: false, locale: 'pt-BR', messages })],
        stubs: { RouterLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } },
      },
    })
    expect(queryByTestId('vue-orbit-footer-github', wrapper.element)).toBeNull()
    expect(getByTestId('vue-orbit-footer-bar', wrapper.element).exists()).toBe(true)
    expect(getByTestId('vue-orbit-footer-link-explore-github', wrapper.element).exists()).toBe(true)
    expect(queryByTestId('vue-orbit-footer-cta-title', wrapper.element)).toBeNull()
    expect(getByTestId('vue-orbit-footer-tagline', wrapper.element).exists()).toBe(true)
    auditTestIds(wrapper.element)
    wrapper.unmount()
  })
})
