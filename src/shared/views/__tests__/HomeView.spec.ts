import { getByTestId } from '@/test-utils/selectors'
import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { describe, expect, it } from 'vite-plus/test'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import HomeView from '../HomeView.vue'

it('apresenta a base e permite abrir a demo', () => {
  const wrapper = mount(HomeView, {
    global: {
      plugins: [createI18n({ legacy: false, locale: 'pt-BR', messages: { 'pt-BR': ptBR } })],
      stubs: { RouterLink: { props: ['to'], template: '<a :href="to"><slot /></a>' } },
    },
  })
  expect(getByTestId('vue-orbit-home-title', wrapper.element).element.tagName).toBe('H1')
  expect(getByTestId('vue-orbit-home-title', wrapper.element).text()).toBe(
    'Seu novo projeto começa por aqui.',
  )
  expect(getByTestId('vue-orbit-home-explore-hero', wrapper.element).attributes('href')).toBe(
    '/demo',
  )
  expect(getByTestId('vue-orbit-home-explore-footer', wrapper.element).attributes('href')).toBe(
    '/demo',
  )
  expect(getByTestId('vue-orbit-home-guide', wrapper.element).attributes('href')).toBe(
    '/maintenance',
  )
})

describe('mensagens da base', () => {
  it('mantém as mesmas chaves novas nos três idiomas', async () => {
    const en = (await import('@/shared/plugins/i18n/en-US.json')).default
    const es = (await import('@/shared/plugins/i18n/es-ES.json')).default
    function keys(value: object, prefix = ''): string[] {
      return Object.entries(value)
        .flatMap(([key, item]) =>
          typeof item === 'object' ? keys(item, `${prefix}${key}.`) : [`${prefix}${key}`],
        )
        .sort()
    }
    for (const namespace of [
      'demo',
      'home',
      'nav',
      'about',
      'preferences',
      'dashboard',
      'maintenance',
    ] as const) {
      expect(keys(en[namespace])).toEqual(keys(ptBR[namespace]))
      expect(keys(es[namespace])).toEqual(keys(ptBR[namespace]))
    }
  })
})
