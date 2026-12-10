import { mount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { expect, it } from 'vite-plus/test'
import { getByTestId, auditTestIds } from '@/test-utils/selectors'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import DemoHomeView from '../DemoHomeView.vue'

it('inicia em Business e permite alternar demonstrações sem renderizar os dois painéis', async () => {
  const wrapper = mount(DemoHomeView, {
    global: {
      plugins: [createI18n({ legacy: false, locale: 'pt-BR', messages: { 'pt-BR': ptBR } })],
      stubs: {
        BusinessHomeView: true,
        DashboardFeature: true,
        GamesFeature: true,
        CinemaFeature: true,
      },
    },
  })
  expect(
    getByTestId('vue-orbit-demo-tab-business', wrapper.element).attributes('aria-selected'),
  ).toBe('true')
  expect(wrapper.findComponent({ name: 'BusinessHomeView' }).exists()).toBe(true)
  await getByTestId('vue-orbit-demo-tab-dashboard', wrapper.element).trigger('mousedown', {
    button: 0,
    ctrlKey: false,
  })
  expect(wrapper.findComponent({ name: 'DashboardFeature' }).exists()).toBe(true)
  expect(wrapper.findComponent({ name: 'BusinessHomeView' }).exists()).toBe(false)
  await getByTestId('vue-orbit-demo-tab-games', wrapper.element).trigger('mousedown', {
    button: 0,
    ctrlKey: false,
  })
  expect(getByTestId('vue-orbit-demo-tab-games', wrapper.element).attributes('aria-selected')).toBe(
    'true',
  )
  expect(wrapper.findComponent({ name: 'GamesFeature' }).exists()).toBe(true)
  expect(wrapper.findComponent({ name: 'BusinessHomeView' }).exists()).toBe(false)
  await getByTestId('vue-orbit-demo-tab-cinema', wrapper.element).trigger('mousedown', {
    button: 0,
    ctrlKey: false,
  })
  expect(
    getByTestId('vue-orbit-demo-tab-cinema', wrapper.element).attributes('aria-selected'),
  ).toBe('true')
  expect(wrapper.findComponent({ name: 'CinemaFeature' }).exists()).toBe(true)
  expect(wrapper.findComponent({ name: 'GamesFeature' }).exists()).toBe(false)
  auditTestIds(wrapper.element)
  wrapper.unmount()
})
