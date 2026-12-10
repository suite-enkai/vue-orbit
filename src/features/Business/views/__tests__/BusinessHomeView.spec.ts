import { getByTestId, queryByTestId, getAllByTestId, auditTestIds } from '@/test-utils/selectors'
import { mount, flushPromises, enableAutoUnmount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { createI18n } from 'vue-i18n'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'
import { dashboardData } from '@/mocks/demo/data'
import DemoHomeView from '../BusinessHomeView.vue'

import type { Dashboard } from '../../schemas/dashboard'

const controls = await vi.hoisted(async () => {
  const { ref } = await import('vue')
  return {
    reduced: ref(false),
    visible: ref(true),
  }
})

vi.mock('motion-v', async (original) => {
  const actual = await original<typeof import('motion-v')>()
  return {
    ...actual,
    useReducedMotion: () => controls.reduced,
    useInView: () => controls.visible,
  }
})

const query = await vi.hoisted(async () => {
  const { ref } = await import('vue')
  return {
    data: ref<Dashboard>(),
    error: ref<Error | null>(null),
    isPending: ref(false),
    refetch: vi.fn<() => Promise<void>>(),
  }
})
vi.mock('@pinia/colada', () => ({ useQuery: () => query }))
enableAutoUnmount(afterEach)
function render(locale = 'pt-BR') {
  return mount(DemoHomeView, {
    attachTo: document.body,
    global: {
      plugins: [createI18n({ legacy: false, locale, messages: { 'pt-BR': ptBR, en, es } })],
    },
  })
}
beforeEach(() => {
  controls.reduced.value = false
  controls.visible.value = true
  query.data.value = dashboardData
  query.error.value = null
  query.isPending.value = false
  query.refetch.mockReset()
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
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('Dashboard de RH', () => {
  it('mostra indicadores, vagas, candidatos, agenda e onboarding', () => {
    const wrapper = render()
    expect(queryByTestId('vue-orbit-dashboard-skeleton', wrapper.element)).toBeNull()
    expect(getByTestId('vue-orbit-dashboard-metric-employees', wrapper.element).text()).toContain(
      '262',
    )
    expect(getByTestId('vue-orbit-dashboard-metric-vacancies', wrapper.element).text()).toContain(
      '10',
    )
    expect(getByTestId('vue-orbit-dashboard-candidates-title', wrapper.element).text()).toBe(
      'Talentos em destaque',
    )
    expect(getByTestId('vue-orbit-dashboard-job-006a0033', wrapper.element).text()).toContain(
      '1 posição',
    )
    expect(getByTestId('vue-orbit-dashboard-agenda-title', wrapper.element).text()).toBe(
      'Próximas entrevistas',
    )
    expect(getByTestId('vue-orbit-dashboard-onboarding-title', wrapper.element).text()).toBe(
      'Boas-vindas ao time',
    )
  })
  it('mostra carregamento e renderiza os dados quando chegam', async () => {
    query.data.value = undefined
    query.isPending.value = true
    const wrapper = render()
    expect(getByTestId('vue-orbit-dashboard-page', wrapper.element).attributes('aria-busy')).toBe(
      'true',
    )
    expect(
      getByTestId('vue-orbit-dashboard-skeleton', wrapper.element).attributes('aria-hidden'),
    ).toBe('true')
    expect(getAllByTestId(/^vue-orbit-dashboard-skeleton-metric-/, wrapper.element)).toHaveLength(4)
    for (const control of ['export', 'department-trigger', 'period-trigger'])
      expect(
        getByTestId(`vue-orbit-dashboard-${control}`, wrapper.element).attributes('disabled'),
      ).toBeDefined()
    auditTestIds(wrapper.element)
    expect(
      getByTestId('vue-orbit-dashboard-loading-spinner', wrapper.element).attributes('aria-label'),
    ).toBe('Carregando dashboard...')
    expect(queryByTestId('vue-orbit-dashboard-metric-employees', wrapper.element)).toBeNull()
    query.data.value = dashboardData
    query.isPending.value = false
    await nextTick()
    expect(getByTestId('vue-orbit-dashboard-page', wrapper.element).attributes('aria-busy')).toBe(
      'false',
    )
    expect(queryByTestId('vue-orbit-dashboard-skeleton', wrapper.element)).toBeNull()
    expect(
      getByTestId('vue-orbit-dashboard-period-trigger', wrapper.element).attributes('disabled'),
    ).toBeUndefined()
    expect(queryByTestId('vue-orbit-dashboard-loading', wrapper.element)).toBeNull()
    expect(getByTestId('vue-orbit-dashboard-metric-employees', wrapper.element).text()).toContain(
      '262',
    )
  })
  it('permite nova tentativa após falha', async () => {
    query.data.value = undefined
    query.error.value = new Error('Network error')
    let completeRetry!: () => void
    query.refetch.mockImplementation(() => {
      query.error.value = null
      query.isPending.value = true
      return new Promise<void>((resolve) => {
        completeRetry = () => {
          query.data.value = dashboardData
          query.isPending.value = false
          resolve()
        }
      })
    })
    const wrapper = render()
    expect(getByTestId('vue-orbit-dashboard-error', wrapper.element).text()).toContain(
      'Não foi possível carregar o dashboard',
    )
    await getByTestId('vue-orbit-dashboard-retry', wrapper.element).trigger('click')
    expect(query.refetch).toHaveBeenCalledOnce()
    expect(queryByTestId('vue-orbit-dashboard-error', wrapper.element)).toBeNull()
    expect(
      getByTestId('vue-orbit-dashboard-loading-spinner', wrapper.element).attributes('aria-label'),
    ).toBe('Carregando dashboard...')
    completeRetry()
    await nextTick()
    expect(queryByTestId('vue-orbit-dashboard-loading', wrapper.element)).toBeNull()
    expect(queryByTestId('vue-orbit-dashboard-error', wrapper.element)).toBeNull()
    expect(getByTestId('vue-orbit-dashboard-metric-employees', wrapper.element).text()).toContain(
      '262',
    )
  })
  it('trata resposta vazia sem renderizar números fictícios', () => {
    query.data.value = {
      departments: [],
      jobs: [],
      candidates: [],
      months: [],
      onboarding: [],
      interviews: [],
    }
    const wrapper = render()
    expect(getByTestId('vue-orbit-dashboard-empty', wrapper.element).text()).toBe(
      'Nenhum dado disponível para o dashboard.',
    )
    expect(queryByTestId('vue-orbit-dashboard-metric-employees', wrapper.element)).toBeNull()
  })
  it.each([
    ['en', 'People overview'],
    ['es', 'Resumen de personas'],
  ])('traduz o dashboard para %s', (locale, title) => {
    const wrapper = render(locale)
    expect(getByTestId('vue-orbit-dashboard-title', wrapper.element).element.tagName).toBe('H1')
    expect(getByTestId('vue-orbit-dashboard-title', wrapper.element).text()).toBe(title)
    expect(getByTestId('vue-orbit-dashboard-page', wrapper.element).text()).not.toContain(
      'dashboard.',
    )
    expect(getByTestId('vue-orbit-dashboard-page', wrapper.element).text()).not.toContain('demo.')
  })

  it('filtra por departamento e período, exporta CSV e cobre movimento reduzido e estados vazios', async () => {
    const createObjectURL = vi.fn<() => string>(() => 'blob:mock-csv')
    const revokeObjectURL = vi.fn<() => void>()
    vi.stubGlobal('URL', { createObjectURL, revokeObjectURL })
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})

    const wrapper = render()
    await getByTestId('vue-orbit-dashboard-export', wrapper.element).trigger('click')
    expect(createObjectURL).toHaveBeenCalledOnce()
    expect(clickSpy).toHaveBeenCalledOnce()
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock-csv')
    expect(getByTestId('vue-orbit-dashboard-export-success', wrapper.element).exists()).toBe(true)

    // Filtra por departamento sem vagas/entrevistas e por período de 3 meses
    await getByTestId('vue-orbit-dashboard-department-trigger', wrapper.element).trigger(
      'keydown',
      { key: 'Enter' },
    )
    await flushPromises()
    await getByTestId('vue-orbit-dashboard-department-people').trigger('click')
    await flushPromises()
    expect(getByTestId('vue-orbit-dashboard-metric-employees', wrapper.element).text()).toContain(
      '28',
    )
    expect(getByTestId('vue-orbit-dashboard-jobs-empty', wrapper.element).exists()).toBe(true)
    expect(getByTestId('vue-orbit-dashboard-agenda-empty', wrapper.element).exists()).toBe(true)

    await getByTestId('vue-orbit-dashboard-export', wrapper.element).trigger('click')
    expect(createObjectURL).toHaveBeenCalledTimes(2)

    await getByTestId('vue-orbit-dashboard-period-trigger', wrapper.element).trigger('keydown', {
      key: 'Enter',
    })
    await flushPromises()
    await getByTestId('vue-orbit-dashboard-period-3').trigger('click')
    await flushPromises()
    expect(getByTestId('vue-orbit-dashboard-period-trigger', wrapper.element).text()).toContain(
      '3 meses',
    )

    // Cobre dados zerados, entrevista órfã, estado não revelado e movimento reduzido
    vi.stubGlobal('IntersectionObserver', class {})
    controls.visible.value = false
    query.data.value = {
      departments: [{ id: 'engineering', employees: 0, retention: 0 }],
      jobs: [],
      candidates: [],
      months: [],
      onboarding: [],
      interviews: [
        {
          id: 'orphan',
          candidateId: 'missing',
          interviewer: 'Equipe',
          kind: 'technical',
          at: '2026-10-12T10:00:00Z',
        },
      ],
    }
    const zeroWrapper = render()
    expect(zeroWrapper.exists()).toBe(true)
    controls.reduced.value = true
    await nextTick()
    expect(
      getByTestId('vue-orbit-dashboard-metric-employees', zeroWrapper.element).text(),
    ).toContain('0')
    wrapper.unmount()
    zeroWrapper.unmount()
  })
})
