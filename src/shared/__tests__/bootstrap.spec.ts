import { mount, flushPromises } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { PiniaColada } from '@pinia/colada'
import { defineComponent, h, nextTick } from 'vue'
import { createMemoryHistory, createRouter } from 'vue-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { getByTestId, queryByTestId } from '@/test-utils/selectors'
import { parseEnv } from '../env'
import { useCounterStore } from '../stores/counter'
import registerFeatures from '../helpers/registerFeatures'
import router from '../router'
import globals from '../globals'
import i18n from '../plugins/i18n'
import { LOCALE_STORAGE_KEY } from '../plugins/i18n/locales'
import App from '../App.vue'
import { TheAppError, TheTemplate } from '../components'
import features from '@/features'
import AboutFeature from '@/features/About/AboutFeature.vue'
import MaintenanceFeature from '@/features/Maintenance/MaintenanceFeature.vue'
import AgentFeature from '@/features/Agent/AgentFeature.vue'
import { dashboardData } from '@/mocks/demo/data'
import { DEMO_RESPONSE_DELAY_MS, demoHandlers } from '@/mocks/demo/handlers'
import { handlers } from '@/mocks/handlers'

beforeEach(() => {
  localStorage.clear()
  document.title = 'Vue Orbit'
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
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  localStorage.clear()
})

describe('parseEnv', () => {
  it('valida variáveis em produção e desenvolvimento e rejeita configuração inválida', () => {
    expect(parseEnv({ DEV: false, VITE_API_URL: 'https://api.example.com' })).toEqual({
      DEV: false,
      VITE_BASE_URL: '/',
      VITE_API_URL: 'https://api.example.com',
    })
    expect(
      parseEnv({
        DEV: true,
        VITE_BASE_URL: '/app/',
        VITE_API_URL: '/api',
        VITE_MOCKS: 'true',
      }),
    ).toEqual({
      DEV: true,
      VITE_BASE_URL: '/app/',
      VITE_API_URL: '/api',
      VITE_MOCKS: 'true',
    })

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => parseEnv({ DEV: false })).toThrow('Variáveis de ambiente inválidas')
    expect(errorSpy).toHaveBeenCalledOnce()
  })

  it('omite ENABLE_MSW no export padrão quando DEV está desativado', async () => {
    vi.resetModules()
    vi.stubEnv('DEV', false)
    const { default: prodEnv } = await import('../env')
    expect(prodEnv.DEV).toBe(false)
    expect('ENABLE_MSW' in prodEnv).toBe(false)
    vi.unstubAllEnvs()
  })
})

describe('useCounterStore', () => {
  it('incrementa o contador e calcula o dobro', () => {
    setActivePinia(createPinia())
    const store = useCounterStore()
    expect(store.count).toBe(0)
    expect(store.doubleCount).toBe(0)
    store.increment()
    expect(store.count).toBe(1)
    expect(store.doubleCount).toBe(2)
  })
})

describe('globals, router, features e componentes compartilhados', () => {
  it('registra todas as features no roteador e restaura rolagem', async () => {
    const installed: unknown[] = []
    globals.install({
      use(plugin: unknown) {
        installed.push(plugin)
      },
    } as never)
    expect(installed).toEqual([i18n, router])

    // Ignora feature sem função router sem falhar
    registerFeatures({ empty: {} } as never)
    expect(features.about).toBeDefined()
    expect(features.demo).toBeDefined()
    expect(features.maintenance).toBeDefined()
    expect(features.packages).toBeDefined()
    expect(features.agent).toBeDefined()

    for (const name of [
      'Home',
      'AboutFeature',
      'AboutHomeView',
      'DemoHomeView',
      'MaintenanceHomeView',
      'PackagesHomeView',
      'AgentHomeView',
    ]) {
      expect(router.hasRoute(name)).toBe(true)
    }

    // Executa loaders lazy das rotas registradas e guarda de About
    await router.push('/about')
    await router.push('/demo')
    await router.push('/maintenance')
    await router.push('/packages')
    await router.push('/agent')
    await router.push('/')

    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      cb(0)
      return 1
    })
    const scrollBehavior = router.options.scrollBehavior!
    expect(
      await scrollBehavior(router.currentRoute.value, router.currentRoute.value, null),
    ).toEqual({ left: 0, top: 0 })
    expect(
      await scrollBehavior(router.currentRoute.value, router.currentRoute.value, {
        left: 10,
        top: 240,
      }),
    ).toEqual({ left: 10, top: 240 })
  })

  it('exporta os componentes compartilhados e renderiza TheTemplate e layouts de feature', () => {
    expect([TheAppError, TheTemplate]).toHaveLength(2)

    const withHeader = mount(TheTemplate, {
      slots: {
        breadcrumb: '<nav>Trilha</nav>',
        titulo: '<h1>Título</h1>',
        acoes: '<button>Ação</button>',
        pagina: '<p>Conteúdo</p>',
      },
    })
    expect(withHeader.find('header').exists()).toBe(true)
    expect(withHeader.text()).toContain('Trilha')
    withHeader.unmount()

    const withoutHeader = mount(TheTemplate, {
      slots: { pagina: '<p>Só página</p>' },
    })
    expect(withoutHeader.find('header').exists()).toBe(false)
    withoutHeader.unmount()

    for (const Feature of [AboutFeature, MaintenanceFeature, AgentFeature]) {
      const wrapper = mount(Feature, {
        global: {
          stubs: {
            RouterView: { template: '<div data-testid="vue-orbit-feature-child">OK</div>' },
          },
        },
      })
      expect(getByTestId('vue-orbit-feature-child', wrapper.element).text()).toBe('OK')
      wrapper.unmount()
    }
  })

  it('sincroniza idioma do plugin i18n, ignora valor inválido e tolera falha no localStorage', async () => {
    i18n.global.locale.value = 'en'
    await nextTick()
    expect(document.documentElement.lang).toBe('en')
    expect(localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('en')

    // Idioma inválido não altera o atributo lang
    ;(i18n.global.locale as { value: string }).value = 'fr'
    await nextTick()
    expect(document.documentElement.lang).toBe('en')

    // Erro ao persistir no localStorage não interrompe a troca
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    i18n.global.locale.value = 'es'
    await nextTick()
    expect(document.documentElement.lang).toBe('es')
    expect(setItemSpy).toHaveBeenCalled()

    setItemSpy.mockRestore()
    i18n.global.locale.value = 'pt-BR'
    await nextTick()
  })

  it('monta App.vue, atualiza título com e sem meta.title e exibe fallback de Suspense', async () => {
    let resolveAsync!: () => void
    const AsyncPage = defineComponent({
      async setup() {
        await new Promise<void>((resolve) => {
          resolveAsync = resolve
        })
        return () => h('div', { 'data-testid': 'vue-orbit-async-page' }, 'Pronto')
      },
    })
    const testRouter = createRouter({
      history: createMemoryHistory(),
      routes: [
        {
          path: '/',
          name: 'Home',
          meta: { title: 'nav.home' },
          component: { template: '<div data-testid="vue-orbit-app-home">Home</div>' },
        },
        {
          path: '/no-title',
          name: 'NoTitle',
          component: { template: '<div data-testid="vue-orbit-app-plain">Plain</div>' },
        },
        {
          path: '/async',
          name: 'Async',
          component: AsyncPage,
        },
      ],
    })
    await testRouter.push('/')
    await testRouter.isReady()

    const wrapper = mount(App, {
      global: {
        plugins: [createPinia(), PiniaColada, i18n, testRouter],
      },
    })
    await flushPromises()
    expect(document.title).toContain('Vue Orbit')
    const content = getByTestId('vue-orbit-navigation-content', wrapper.element)
    const focus = vi.spyOn(content.element as HTMLElement, 'focus')
    const scrollIntoView = vi.fn<HTMLElement['scrollIntoView']>()
    Object.assign(content.element, { scrollIntoView })
    expect(getByTestId('vue-orbit-navigation-skip', wrapper.element).attributes('tabindex')).toBe(
      '-1',
    )
    await getByTestId('vue-orbit-navigation-skip', wrapper.element).trigger('click')
    expect(focus).toHaveBeenCalledWith({ preventScroll: true })
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start' })
    expect(testRouter.currentRoute.value.fullPath).toBe('/')

    expect(getByTestId('vue-orbit-footer-cta-title', wrapper.element).exists()).toBe(true)

    await testRouter.push('/no-title')
    await flushPromises()
    expect(document.title).toBe('Vue Orbit')
    expect(queryByTestId('vue-orbit-footer-cta-title', wrapper.element)).toBeNull()
    wrapper.unmount()

    await testRouter.push('/async')
    await testRouter.isReady()
    const asyncWrapper = mount(App, {
      global: {
        plugins: [createPinia(), PiniaColada, i18n, testRouter],
      },
    })
    await nextTick()
    expect(getByTestId('vue-orbit-navigation-loading', asyncWrapper.element).exists()).toBe(true)
    resolveAsync()
    await flushPromises()
    expect(getByTestId('vue-orbit-async-page', asyncWrapper.element).text()).toBe('Pronto')
    asyncWrapper.unmount()
  })
})

describe('mocks MSW e main.ts', () => {
  it('expõe handlers de demonstração com atraso configurado e worker de browser', async () => {
    expect(handlers).toEqual(demoHandlers)
    vi.useFakeTimers()
    const request = new Request('http://localhost/api/demo/dashboard')
    const responsePromise = demoHandlers[0]!.run({
      request,
      requestId: 'req-1',
    })
    await vi.advanceTimersByTimeAsync(DEMO_RESPONSE_DELAY_MS)
    const result = await responsePromise
    expect(await result?.response?.json()).toEqual(dashboardData)
    vi.useRealTimers()

    vi.resetModules()
    const setupWorker = vi.fn<(...args: unknown[]) => { start: () => Promise<void> }>(() => ({
      start: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
    }))
    vi.doMock('msw/browser', () => ({ setupWorker }))
    const { worker } = await import('@/mocks/browser')
    expect(worker).toBeDefined()
    expect(setupWorker).toHaveBeenCalledOnce()
    expect(setupWorker.mock.calls[0]).toHaveLength(demoHandlers.length)
    vi.doUnmock('msw/browser')
  })

  it('inicializa a aplicação em main.ts com e sem MSW', async () => {
    const startMock = vi.fn<() => Promise<void>>().mockResolvedValue(undefined)
    const mountMock = vi.fn<() => void>()
    const useMock = vi.fn<() => void>()

    async function runMain(dev: boolean, enableMsw: string | undefined) {
      vi.resetModules()
      startMock.mockClear()
      mountMock.mockClear()
      useMock.mockClear()
      vi.stubEnv('DEV', dev)
      vi.doMock('vue', async (original) => {
        const actual = await original<typeof import('vue')>()
        return {
          ...actual,
          createApp: () => ({
            use: useMock,
            mount: mountMock,
          }),
        }
      })
      vi.doMock('@/shared/env', () => ({
        default: {
          DEV: dev,
          BASE_URL: '/',
          API_URL: '/api',
          ...(enableMsw !== undefined ? { ENABLE_MSW: enableMsw } : {}),
        },
      }))
      vi.doMock('@/mocks/browser', () => ({ worker: { start: startMock } }))
      await import('@/main')
      await flushPromises()
      vi.doUnmock('vue')
      vi.doUnmock('@/shared/env')
      vi.doUnmock('@/mocks/browser')
      vi.unstubAllEnvs()
    }

    await runMain(false, 'true')
    expect(startMock).not.toHaveBeenCalled()
    expect(mountMock).toHaveBeenCalledWith('#app')

    await runMain(true, 'false')
    expect(startMock).not.toHaveBeenCalled()
    expect(mountMock).toHaveBeenCalledWith('#app')

    await runMain(true, 'true')
    expect(startMock).toHaveBeenCalledWith({ onUnhandledFrame: 'bypass' })
    expect(mountMock).toHaveBeenCalledWith('#app')
  })
})
