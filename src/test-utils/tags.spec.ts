import registry from '../../TAGS.md?raw'
import { mount, flushPromises, type VueWrapper } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { afterEach, expect, it, vi } from 'vite-plus/test'
import CandidateTable from '@/features/Business/components/CandidateTable.vue'
import OnboardingList from '@/features/Business/components/OnboardingList.vue'
import RecruitmentChart from '@/features/Business/components/RecruitmentChart.vue'
import AppPreferences from '@/shared/components/AppPreferences/AppPreferences.vue'
import TheAppError from '@/shared/components/TheAppError/TheAppError.vue'
import { dashboardData } from '@/mocks/demo/data'
import { testKey } from '@/shared/helpers/testKey'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import { auditTestIds, getByTestId } from './selectors'

const wrappers: VueWrapper[] = []
afterEach(() => {
  wrappers.forEach((wrapper) => wrapper.unmount())
  wrappers.length = 0
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

it('mantém IDs únicos em instâncias repetidas, incluindo menus e perfis teleportados', async () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  const global = {
    plugins: [createI18n({ legacy: false, locale: 'pt-BR', messages: { 'pt-BR': ptBR } })],
  }
  for (const testScope of ['primary', 'secondary']) {
    wrappers.push(
      mount(CandidateTable, {
        props: { testScope, candidates: dashboardData.candidates, jobs: dashboardData.jobs },
        attachTo: document.body,
        global,
      }),
    )
    wrappers.push(
      mount(OnboardingList, {
        props: { testScope, people: dashboardData.onboarding },
        attachTo: document.body,
        global,
      }),
    )
    wrappers.push(
      mount(RecruitmentChart, {
        props: { testScope, months: [{ month: '2026-10', hires: 2, target: 3 }] },
        attachTo: document.body,
        global,
      }),
    )
    wrappers.push(mount(AppPreferences, { props: { testScope }, attachTo: document.body, global }))
    wrappers.push(
      mount(TheAppError, {
        props: { testScope, details: 'Falha simulada', showRetry: true, dismissible: true },
        attachTo: document.body,
      }),
    )
  }
  auditTestIds()
  expect(getByTestId('vue-orbit-candidates-primary-root').exists()).toBe(true)
  for (const testScope of ['primary', 'secondary']) {
    getByTestId(`vue-orbit-candidates-${testScope}-row-00630031`)
    getByTestId(`vue-orbit-candidates-${testScope}-row-00630032`)
    getByTestId(`vue-orbit-onboarding-${testScope}-person-006f0031`)
    getByTestId(`vue-orbit-onboarding-${testScope}-person-006f0032`)
    await getByTestId(`vue-orbit-preferences-${testScope}-language-trigger`).trigger('keydown', {
      key: 'Enter',
    })
    await flushPromises()
    getByTestId(`vue-orbit-preferences-${testScope}-language-pt-br`)
    getByTestId(`vue-orbit-preferences-${testScope}-language-en`)
    auditTestIds()
    await getByTestId(`vue-orbit-preferences-${testScope}-language-en`).trigger('keydown', {
      key: 'Escape',
    })
    await flushPromises()
    await getByTestId(`vue-orbit-candidates-${testScope}-profile-open-00630031`).trigger('click')
    await flushPromises()
    getByTestId(`vue-orbit-candidates-${testScope}-profile-00630031`)
    getByTestId(`vue-orbit-candidates-${testScope}-profile-dismiss-00630031`)
    auditTestIds()
    await getByTestId(`vue-orbit-candidates-${testScope}-profile-close-00630031`).trigger('click')
    await flushPromises()
  }
})

it('registra cada declaração de seletor uma única vez, incluindo o botão delegado do diálogo', () => {
  const sources = import.meta.glob('/src/**/*.vue', {
    query: '?raw',
    import: 'default',
    eager: true,
  }) as Record<string, string>
  const declarations: string[] = []
  for (const source of Object.values(sources)) {
    for (const match of source.matchAll(/:?data-testid="([^"]+)"/g)) {
      if (match[1] === 'closeTestId') continue
      const pattern = match[1]!
        .replace(/^`|`$/g, '')
        .replace(/\$\{testKey\(([^)]+)\)\}/g, '{key($1)}')
        .replace(
          /\$\{([^}]+)\}/g,
          (_, value: string) => `{${value.replace('option.value.toLowerCase()', 'locale')}}`,
        )
      declarations.push(pattern)
      expect(
        registry.split('\n').filter((line) => line.split('|')[1]?.trim() === `\`${pattern}\``),
      ).toHaveLength(1)
    }
  }
  expect(new Set(declarations).size).toBe(declarations.length)
  expect(registry).toContain('vue-orbit-candidates-{testScope}-profile-dismiss-{key(selected.id)}')
})

it('codifica IDs opacos sem colisões por pontuação, caixa ou Unicode', () => {
  const values = ['c1', 'C1', 'c-1', 'c 1', 'é', 'e', '😀', '00630031']
  expect(new Set(values.map(testKey)).size).toBe(values.length)
  expect(testKey('c1')).toBe('00630031')
  expect(values.map(testKey).every((key) => /^[a-f0-9]+$/.test(key))).toBe(true)
})

it('identifica estados vazios em componentes reutilizados', () => {
  const global = {
    plugins: [createI18n({ legacy: false, locale: 'pt-BR', messages: { 'pt-BR': ptBR } })],
  }
  wrappers.push(
    mount(OnboardingList, {
      props: { testScope: 'empty', people: [] },
      attachTo: document.body,
      global,
    }),
  )
  wrappers.push(
    mount(CandidateTable, {
      props: { testScope: 'empty', candidates: [], jobs: [] },
      attachTo: document.body,
      global,
    }),
  )
  expect(getByTestId('vue-orbit-onboarding-empty-empty').text()).toContain('Nenhuma')
  expect(getByTestId('vue-orbit-candidates-empty-empty').text()).toContain('Nenhum candidato')
  auditTestIds()
})
