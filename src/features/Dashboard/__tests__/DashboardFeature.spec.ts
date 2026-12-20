import { mount, enableAutoUnmount, flushPromises } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { defineComponent, h, shallowRef, nextTick } from 'vue'
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test'
import { getByTestId, queryByTestId, auditTestIds } from '@/test-utils/selectors'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'
import DashboardFeature from '../DashboardFeature.vue'
import DashboardRevenueChart from '../components/DashboardRevenueChart.vue'
import DashboardRetentionChart from '../components/DashboardRetentionChart.vue'
import { periods, type RevenueSeries } from '../data/fixtures'

enableAutoUnmount(afterEach)
beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})
afterEach(() => vi.unstubAllGlobals())
const global = (locale = 'pt-BR') => ({
  plugins: [createI18n({ legacy: false, locale, messages: { 'pt-BR': ptBR, en, es } })],
})
const render = () => mount(DashboardFeature, { attachTo: document.body, global: global() })

it('alterna período, datas e busca sem afetar as outras features', async () => {
  render()
  expect(getByTestId('vue-orbit-crm-metric-leads').text()).toContain('129')
  expect(getByTestId('vue-orbit-crm-revenue-total').text()).toMatch(/R\$\s*30\.240/)
  await getByTestId('vue-orbit-crm-revenue-overview-date-2026-03-15').trigger('click')
  expect(getByTestId('vue-orbit-crm-revenue-overview-value').text()).toMatch(/30\.240/)
  expect(getByTestId('vue-orbit-crm-period').element.tagName).toBe('BUTTON')
  await getByTestId('vue-orbit-crm-period').trigger('keydown', { key: 'Enter' })
  await flushPromises()
  expect(getByTestId('vue-orbit-crm-period-menu').attributes('role')).toBe('listbox')
  auditTestIds()
  await getByTestId('vue-orbit-crm-period-option-week').trigger('keydown', { key: 'Enter' })
  await flushPromises()
  expect(getByTestId('vue-orbit-crm-metric-leads').text()).toContain('38')
  expect(getByTestId('vue-orbit-crm-revenue-total').text()).toMatch(/8\.640/)
  await getByTestId('vue-orbit-crm-revenue-overview-date-2026-03-15').trigger('click')
  expect(getByTestId('vue-orbit-crm-revenue-overview-value').text()).toMatch(/8\.640/)
  await getByTestId('vue-orbit-crm-search').setValue('  AURORA  ')
  expect(getByTestId('vue-orbit-crm-contact-count').text()).toBe('1 contato')
  expect(getByTestId('vue-orbit-crm-contact-ana').text()).toContain('Ana Martins')
  await getByTestId('vue-orbit-crm-search').setValue('Sem correspondência')
  expect(getByTestId('vue-orbit-crm-contacts-empty').text()).toContain('Nenhum contato')
  await getByTestId('vue-orbit-crm-search-clear').trigger('click')
  expect(getByTestId('vue-orbit-crm-contact-count').text()).toBe('4 contatos')
  for (const view of ['sources', 'qualification', 'status']) {
    await getByTestId(`vue-orbit-crm-lead-tab-${view}`).trigger('mousedown', {
      button: 0,
      ctrlKey: false,
    })
    expect(getByTestId(`vue-orbit-crm-lead-panel-${view}`).exists()).toBe(true)
    auditTestIds()
  }
  await getByTestId('vue-orbit-crm-nav-analytics').trigger('click')
  expect(document.activeElement).toBe(getByTestId('vue-orbit-crm-retention-region').element)
  await getByTestId('vue-orbit-crm-nav-overview').trigger('click')
  expect(document.activeElement).toBe(getByTestId('vue-orbit-crm-title').element)
})

it('abre os painéis locais, personaliza a referência e restaura o foco', async () => {
  render()
  for (const panel of ['contacts', 'deals', 'calendar', 'workflows']) {
    await getByTestId(`vue-orbit-crm-nav-${panel}`).trigger('click')
    await flushPromises()
    expect(getByTestId('vue-orbit-crm-dialog').attributes('role')).toBe('dialog')
    auditTestIds()
    await getByTestId('vue-orbit-crm-dialog-close').trigger('click')
    await flushPromises()
    expect(document.activeElement).toBe(getByTestId(`vue-orbit-crm-nav-${panel}`).element)
  }
  for (const action of ['news', 'help']) {
    await getByTestId(`vue-orbit-crm-${action}`).trigger('click')
    await flushPromises()
    expect(getByTestId('vue-orbit-crm-dialog').text()).not.toBe('')
    await getByTestId('vue-orbit-crm-dialog-close').trigger('click')
    await flushPromises()
  }
  await getByTestId('vue-orbit-crm-settings').trigger('click')
  await flushPromises()
  await getByTestId('vue-orbit-crm-show-target').trigger('click')
  expect(getByTestId('vue-orbit-crm-revenue-overview-target').exists()).toBe(true)
  await getByTestId('vue-orbit-crm-dialog-close').trigger('click')
  await flushPromises()
  await getByTestId('vue-orbit-crm-customize').trigger('click')
  await flushPromises()
  await getByTestId('vue-orbit-crm-show-target').trigger('click')
  expect(queryByTestId('vue-orbit-crm-revenue-overview-target')).toBeNull()
  await getByTestId('vue-orbit-crm-dialog-close').trigger('click')
  await flushPromises()
})

it('isola gráficos repetidos e permite ocultar e recuperar todos os segmentos', async () => {
  const first = mount(DashboardRetentionChart, {
    props: { testScope: 'primary' },
    attachTo: document.body,
    global: global(),
  })
  const second = mount(DashboardRetentionChart, {
    props: { testScope: 'secondary' },
    attachTo: document.body,
    global: global(),
  })
  auditTestIds()
  for (const id of ['enterprise', 'smb', 'startup'])
    await getByTestId(`vue-orbit-crm-retention-primary-toggle-${id}`).trigger('click')
  expect(getByTestId('vue-orbit-crm-retention-primary-empty').text()).toContain(
    'Selecione um segmento',
  )
  expect(getByTestId('vue-orbit-crm-retention-secondary-bar-2026-01-enterprise').exists()).toBe(
    true,
  )
  await getByTestId('vue-orbit-crm-retention-primary-toggle-enterprise').trigger('click')
  expect(queryByTestId('vue-orbit-crm-retention-primary-empty')).toBeNull()
  expect(first.exists() && second.exists()).toBe(true)
})

it('mantém instâncias e atualização de série independentes, inclusive com um único ponto', async () => {
  const points = shallowRef<RevenueSeries>(periods.month.points)
  mount(
    defineComponent({
      setup: () => () =>
        h(DashboardRevenueChart, { testScope: 'primary', points: points.value, showTarget: false }),
    }),
    {
      attachTo: document.body,
      global: global(),
    },
  )
  mount(DashboardRevenueChart, {
    props: {
      testScope: 'secondary',
      points: [{ id: '2026-03-01', value: 5000 }],
      showTarget: true,
    },
    attachTo: document.body,
    global: global(),
  })
  auditTestIds()
  await getByTestId('vue-orbit-crm-revenue-primary-date-2026-02-19').trigger('click')
  points.value = periods.week.points
  await nextTick()
  expect(getByTestId('vue-orbit-crm-revenue-primary-value').text()).toMatch(/6\.800/)
  expect(getByTestId('vue-orbit-crm-revenue-secondary-value').text()).toMatch(/5\.000/)
})

it.each([
  ['en', 'Search contacts…'],
  ['es', 'Buscar contactos…'],
])('traduz o Dashboard em %s', (locale, search) => {
  mount(DashboardFeature, { attachTo: document.body, global: global(locale) })
  expect(getByTestId('vue-orbit-crm-search').attributes('placeholder')).toBe(search)
})
