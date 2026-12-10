import { mount, flushPromises, enableAutoUnmount } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { afterEach, beforeEach, expect, it, vi } from 'vite-plus/test'
import { auditTestIds, getByTestId, getAllByTestId, queryByTestId } from '@/test-utils/selectors'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'
import GamesFeature from '../GamesFeature.vue'

const controls = await vi.hoisted(async () => {
  const { ref } = await import('vue')
  return { reduced: ref(false) }
})
vi.mock('motion-v', async (original) => ({
  ...(await original<typeof import('motion-v')>()),
  useReducedMotion: () => controls.reduced,
}))
beforeEach(() => {
  controls.reduced.value = false
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
})

enableAutoUnmount(afterEach)
afterEach(() => vi.unstubAllGlobals())
const render = (locale = 'pt-BR') =>
  mount(GamesFeature, {
    attachTo: document.body,
    global: {
      plugins: [createI18n({ legacy: false, locale, messages: { 'pt-BR': ptBR, en, es } })],
    },
  })

it('combina busca, plataforma e preço e recupera o estado vazio', async () => {
  const wrapper = render()
  const count = () => getAllByTestId(/^vue-orbit-games-product-/, wrapper.element).length
  expect(count()).toBe(6)
  expect(getByTestId('vue-orbit-games-product-blade').text()).toMatch(/R\$\s*13,34/)
  expect(getByTestId('vue-orbit-games-budget-10').text()).toMatch(/R\$\s*10,00/)
  expect(getByTestId('vue-orbit-games-hero').text()).toMatch(/R\$\s*29,99/)
  auditTestIds()
  await getByTestId('vue-orbit-games-search').setValue('  HADES  ')
  expect(count()).toBe(1)
  await getByTestId('vue-orbit-games-budget-10').trigger('click')
  expect(count()).toBe(0)
  expect(getByTestId('vue-orbit-games-empty').text()).toContain('Nenhum jogo')
  await getByTestId('vue-orbit-games-clear').trigger('click')
  expect(count()).toBe(6)
  await getByTestId('vue-orbit-games-platform-steam').trigger('click')
  expect(count()).toBe(3)
  await getByTestId('vue-orbit-games-platform-steam').trigger('click')
  expect(count()).toBe(6)
  await getByTestId('vue-orbit-games-budget-10').trigger('click')
  expect(count()).toBe(1)
  await getByTestId('vue-orbit-games-budget-10').trigger('click')
  expect(count()).toBe(6)
  await getByTestId('vue-orbit-games-platform-riot').trigger('click')
  expect(count()).toBe(0)
  await getByTestId('vue-orbit-games-reset').trigger('click')
  expect(count()).toBe(6)
  await getByTestId('vue-orbit-games-search').setValue('inexistente')
  await getByTestId('vue-orbit-games-explore').trigger('click')
  expect(count()).toBe(6)
})

it('alterna banners, abre ofertas, adiciona uma vez e mantém a seleção entre diálogos', async () => {
  render()
  await getByTestId('vue-orbit-games-slide-cyberpunk').trigger('click')
  expect(getByTestId('vue-orbit-games-hero').text()).toContain('Night City')
  await getByTestId('vue-orbit-games-slide-elden').trigger('click')
  expect(getByTestId('vue-orbit-games-hero').text()).toContain('Uma nova aventura')
  await getByTestId('vue-orbit-games-slide-nba').trigger('click')
  expect(getByTestId('vue-orbit-games-slide-nba').attributes('aria-pressed')).toBe('true')
  await getByTestId('vue-orbit-games-deal-rome').trigger('click')
  await flushPromises()
  expect(getByTestId('vue-orbit-games-details').text()).toContain('ROME REMASTERED')
  expect(getByTestId('vue-orbit-games-details').text()).toMatch(/R\$\s*14,99/)
  auditTestIds()
  await getByTestId('vue-orbit-games-add').trigger('click')
  expect(getByTestId('vue-orbit-games-add').attributes('disabled')).toBeDefined()
  expect(getByTestId('vue-orbit-games-added').text()).toContain('Nenhuma compra')
  expect(getByTestId('vue-orbit-games-cart').text()).toContain('1')
  await getByTestId('vue-orbit-games-details-close').trigger('click')
  await flushPromises()
  expect(queryByTestId('vue-orbit-games-details')).toBeNull()
  expect(document.activeElement).toBe(getByTestId('vue-orbit-games-deal-rome').element)
  await getByTestId('vue-orbit-games-product-hades').trigger('click')
  await flushPromises()
  expect(getByTestId('vue-orbit-games-add').attributes('disabled')).toBeUndefined()
  await getByTestId('vue-orbit-games-add').trigger('click')
  expect(getByTestId('vue-orbit-games-cart').text()).toContain('2')
  await getByTestId('vue-orbit-games-details-close').trigger('click')
  await flushPromises()
})

it.each([
  ['en', 'Find your next game'],
  ['es', 'Encuentra tu próximo juego'],
])('traduz a vitrine em %s', (locale, search) => {
  render(locale)
  expect(getByTestId('vue-orbit-games-search').attributes('placeholder')).toBe(search)
})

it('mantém preços e interações sem animação quando o usuário reduz movimento', async () => {
  controls.reduced.value = true
  const wrapper = render()
  expect(getByTestId('vue-orbit-games-page').attributes('style')).not.toMatch(/opacity:\s*0(?:;|$)/)
  await getByTestId('vue-orbit-games-slide-cyberpunk').trigger('click')
  await getByTestId('vue-orbit-games-budget-10').trigger('click')
  expect(getByTestId('vue-orbit-games-product-neon').text()).toMatch(/R\$\s*7,59/)
  await getByTestId('vue-orbit-games-product-neon').trigger('click')
  await flushPromises()
  await getByTestId('vue-orbit-games-add').trigger('click')
  expect(getByTestId('vue-orbit-games-cart').text()).toContain('1')
  auditTestIds(wrapper.element)
  await getByTestId('vue-orbit-games-details-close').trigger('click')
  await flushPromises()
})
