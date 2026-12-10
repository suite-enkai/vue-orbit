import { getByTestId, getAllByTestId, queryByTestId } from '@/test-utils/selectors'
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { createI18n } from 'vue-i18n'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import { dashboardData } from '@/mocks/demo/data'
import RecruitmentChart from '../RecruitmentChart.vue'
import CandidateTable from '../CandidateTable.vue'
import OnboardingList from '../OnboardingList.vue'
import DemoFeature from '@/features/Demo/DemoFeature.vue'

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

const wrappers: VueWrapper[] = []
function i18n() {
  return createI18n({ legacy: false, locale: 'pt-BR', messages: { 'pt-BR': ptBR } })
}
beforeEach(() =>
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  ),
)
afterEach(() => {
  reducedMotion.value = false
  wrappers.forEach((wrapper) => wrapper.unmount())
  wrappers.length = 0
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

describe('RecruitmentChart', () => {
  it('apresenta valores acessíveis e trata meses sem contratações', () => {
    const wrapper = mount(RecruitmentChart, {
      props: { testScope: 'test', months: [{ month: '2026-10', hires: 0, target: 0 }] },
      global: { plugins: [i18n()] },
    })
    wrappers.push(wrapper)
    expect(
      getByTestId('vue-orbit-recruitment-test-image', wrapper.element).attributes('role'),
    ).toBe('img')
    expect(
      getByTestId('vue-orbit-recruitment-test-image', wrapper.element).attributes('aria-label'),
    ).toBe('Evolução das contratações')
    expect(
      getByTestId(
        'vue-orbit-recruitment-test-month-0032003000320036002d00310030',
        wrapper.element,
      ).text(),
    ).toContain('0 contratações, meta de 0')
    expect(getByTestId('vue-orbit-recruitment-test-chart', wrapper.element).html()).not.toMatch(
      /NaN|Infinity/,
    )
    expect(
      [0, 1, 2, 3, 4].map((tick) =>
        getByTestId(`vue-orbit-recruitment-test-axis-${tick}`, wrapper.element).text(),
      ),
    ).toEqual(['0', '1', '2', '3', '4'])
  })

  it('mantém barras ocultas antes da revelação e exibe ao revelar', async () => {
    const revealed = ref(false)
    const wrapper = mount(
      defineComponent({
        components: { RecruitmentChart },
        setup: () => ({
          revealed,
          months: [{ month: '2026-10', hires: 6, target: 8 }],
        }),
        template: '<RecruitmentChart test-scope="reveal" :months="months" :revealed="revealed" />',
      }),
      {
        global: { plugins: [i18n()] },
      },
    )
    wrappers.push(wrapper)
    expect(getByTestId('vue-orbit-recruitment-reveal-chart', wrapper.element).html()).not.toMatch(
      /NaN|Infinity/,
    )
    revealed.value = true
    await nextTick()
    expect(
      getByTestId(
        'vue-orbit-recruitment-reveal-month-0032003000320036002d00310030',
        wrapper.element,
      ).text(),
    ).toContain('6 contratações, meta de 8')
    reducedMotion.value = true
    await nextTick()
    expect(getByTestId('vue-orbit-recruitment-reveal-image', wrapper.element).exists()).toBe(true)
  })
})

describe('OnboardingList', () => {
  it('avança as etapas localmente sem alterar os dados recebidos', async () => {
    const person = structuredClone(dashboardData.onboarding[0]!)
    const wrapper = mount(OnboardingList, {
      props: { testScope: 'test', people: [person] },
      global: { plugins: [i18n()] },
    })
    wrappers.push(wrapper)
    expect(
      getByTestId('vue-orbit-onboarding-test-progress-006f0031', wrapper.element).attributes(
        'aria-valuenow',
      ),
    ).toBe('50')
    await getByTestId('vue-orbit-onboarding-test-next-006f0031', wrapper.element).trigger('click')
    expect(
      getByTestId('vue-orbit-onboarding-test-progress-006f0031', wrapper.element).attributes(
        'aria-valuenow',
      ),
    ).toBe('75')
    await getByTestId('vue-orbit-onboarding-test-next-006f0031', wrapper.element).trigger('click')
    expect(
      getByTestId('vue-orbit-onboarding-test-progress-006f0031', wrapper.element).attributes(
        'aria-valuenow',
      ),
    ).toBe('100')
    expect(
      getByTestId('vue-orbit-onboarding-test-next-006f0031', wrapper.element).attributes(
        'disabled',
      ),
    ).toBeDefined()
    expect(getByTestId('vue-orbit-onboarding-test-status-006f0031', wrapper.element).text()).toBe(
      'Integração concluída',
    )
    const nextButton = getByTestId('vue-orbit-onboarding-test-next-006f0031', wrapper.element)
    ;(nextButton.element as HTMLButtonElement).disabled = false
    await nextButton.trigger('click')
    expect(
      getByTestId('vue-orbit-onboarding-test-progress-006f0031', wrapper.element).attributes(
        'aria-valuenow',
      ),
    ).toBe('100')
    expect(person.tasks.filter((task) => task.done)).toHaveLength(2)
  })
})

describe('CandidateTable', () => {
  function render() {
    const wrapper = mount(CandidateTable, {
      attachTo: document.body,
      props: { testScope: 'test', candidates: dashboardData.candidates, jobs: dashboardData.jobs },
      global: { plugins: [i18n()] },
    })
    wrappers.push(wrapper)
    return wrapper
  }
  it('pagina, busca por nome ou cargo e mostra resultados vazios', async () => {
    const wrapper = render()
    expect(getAllByTestId(/^vue-orbit-candidates-test-row-/, wrapper.element)).toHaveLength(5)
    await getByTestId('vue-orbit-candidates-test-next', wrapper.element).trigger('click')
    expect(getByTestId('vue-orbit-candidates-test-results', wrapper.element).text()).toContain(
      'Página 2 de 2',
    )
    await getByTestId('vue-orbit-candidates-test-previous', wrapper.element).trigger('click')
    expect(getByTestId('vue-orbit-candidates-test-results', wrapper.element).text()).toContain(
      'Página 1 de 2',
    )
    await getByTestId('vue-orbit-candidates-test-stage-trigger', wrapper.element).trigger(
      'keydown',
      { key: 'Enter' },
    )
    await flushPromises()
    await getByTestId('vue-orbit-candidates-test-stage-offer').trigger('click')
    await flushPromises()
    expect(getByTestId('vue-orbit-candidates-test-results', wrapper.element).text()).toContain(
      '2 candidatos',
    )
    await getByTestId('vue-orbit-candidates-test-stage-trigger', wrapper.element).trigger(
      'keydown',
      { key: 'Enter' },
    )
    await flushPromises()
    await getByTestId('vue-orbit-candidates-test-stage-all').trigger('click')
    await flushPromises()
    await getByTestId('vue-orbit-candidates-test-search', wrapper.element).setValue('Ana Martins')
    expect(getAllByTestId(/^vue-orbit-candidates-test-row-/, wrapper.element)).toHaveLength(1)
    expect(getByTestId('vue-orbit-candidates-test-row-00630031', wrapper.element).text()).toContain(
      'Ana Martins',
    )
    expect(getByTestId('vue-orbit-candidates-test-results', wrapper.element).text()).toContain(
      'Página 1 de 1',
    )
    await getByTestId('vue-orbit-candidates-test-search', wrapper.element).setValue(
      'Backend Developer',
    )
    expect(getAllByTestId(/^vue-orbit-candidates-test-row-/, wrapper.element)).toHaveLength(2)
    await getByTestId('vue-orbit-candidates-test-search', wrapper.element).setValue(
      'Sem correspondência',
    )
    expect(getByTestId('vue-orbit-candidates-test-empty', wrapper.element).text()).toBe(
      'Nenhum candidato encontrado.',
    )
  })
  it('abre os detalhes de um candidato e fecha o diálogo', async () => {
    const wrapper = render()
    await getByTestId('vue-orbit-candidates-test-profile-open-00630031', wrapper.element).trigger(
      'click',
    )
    await flushPromises()
    const dialog = getByTestId('vue-orbit-candidates-test-profile-00630031').element
    expect(dialog.textContent).toContain('ana.martins@example.com')
    await getByTestId('vue-orbit-candidates-test-profile-close-00630031').trigger('click')
    await flushPromises()
    expect(queryByTestId('vue-orbit-candidates-test-profile-00630031')).toBeNull()
  })
})

it('renderiza a rota filha no layout da Demo', () => {
  const wrapper = mount(DemoFeature, {
    global: {
      stubs: {
        RouterView: {
          template:
            '<div data-testid="vue-orbit-demo-test-child-route">Conteúdo da rota filha</div>',
        },
      },
    },
  })
  wrappers.push(wrapper)
  expect(getByTestId('vue-orbit-demo-test-child-route', wrapper.element).text()).toBe(
    'Conteúdo da rota filha',
  )
})
