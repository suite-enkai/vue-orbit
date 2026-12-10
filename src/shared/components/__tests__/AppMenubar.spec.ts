import { mount, flushPromises } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { auditTestIds, getByTestId } from '@/test-utils/selectors'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'
import { AppMenubar } from '../AppMenubar'

const reducedMotion = await vi.hoisted(async () => {
  const { ref } = await import('vue')
  return ref(false)
})

vi.mock('motion-v', async (original) => {
  const actual = await original<typeof import('motion-v')>()
  return {
    ...actual,
    useReducedMotion: () => reducedMotion,
  }
})

afterEach(() => {
  reducedMotion.value = false
})

const messages = { 'pt-BR': ptBR, en, es }

describe('AppMenubar', () => {
  it.each(['pt-BR', 'en', 'es'] as const)(
    'traduz os links e acompanha a rota em %s',
    async (locale) => {
      const router = createRouter({
        history: createMemoryHistory(),
        routes: ['/', '/demo', '/about', '/packages', '/maintenance', '/agent'].map((path) => ({
          path,
          component: { template: '<div />' },
        })),
      })
      await router.push('/about')
      await router.isReady()
      const wrapper = mount(AppMenubar, {
        global: { plugins: [router, createI18n({ legacy: false, locale, messages })] },
      })
      expect(
        getByTestId('vue-orbit-navigation-menubar', wrapper.element).attributes('aria-label'),
      ).toBe(messages[locale].nav.primary)
      for (const item of ['home', 'demo', 'about', 'packages', 'maintenance', 'agent'] as const) {
        expect(getByTestId(`vue-orbit-navigation-${item}`, wrapper.element).text()).toBe(
          messages[locale].nav[item],
        )
      }
      expect(
        getByTestId('vue-orbit-navigation-about', wrapper.element).attributes('aria-current'),
      ).toBe('page')
      await getByTestId('vue-orbit-navigation-maintenance', wrapper.element).trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/maintenance')
      expect(
        getByTestId('vue-orbit-navigation-maintenance', wrapper.element).attributes('aria-current'),
      ).toBe('page')
      expect(
        getByTestId('vue-orbit-navigation-about', wrapper.element).attributes('aria-current'),
      ).toBeUndefined()
      await getByTestId('vue-orbit-navigation-agent', wrapper.element).trigger('click')
      await flushPromises()
      expect(router.currentRoute.value.path).toBe('/agent')
      expect(getByTestId('vue-orbit-navigation-indicator-agent', wrapper.element).exists()).toBe(
        true,
      )
      auditTestIds(wrapper.element)
      wrapper.unmount()
    },
  )

  it('suporta modo embutido e remove layout animation com movimento reduzido', async () => {
    reducedMotion.value = true
    const router = createRouter({
      history: createMemoryHistory(),
      routes: ['/', '/demo', '/about', '/packages', '/maintenance', '/agent'].map((path) => ({
        path,
        component: { template: '<div />' },
      })),
    })
    await router.push('/')
    await router.isReady()
    const wrapper = mount(AppMenubar, {
      props: { embedded: true },
      global: { plugins: [router, createI18n({ legacy: false, locale: 'pt-BR', messages })] },
    })
    expect(getByTestId('vue-orbit-navigation-menubar', wrapper.element).classes()).toContain('p-0')
    expect(getByTestId('vue-orbit-navigation-indicator-home', wrapper.element).exists()).toBe(true)
    wrapper.unmount()
  })
})
