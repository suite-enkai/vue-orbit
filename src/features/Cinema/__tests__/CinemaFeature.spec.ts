import { mount, enableAutoUnmount, flushPromises } from '@vue/test-utils'
import { createI18n } from 'vue-i18n'
import { afterEach, expect, it } from 'vite-plus/test'
import { auditTestIds, getByTestId, queryByTestId, getAllByTestId } from '@/test-utils/selectors'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'
import CinemaFeature from '../CinemaFeature.vue'

enableAutoUnmount(afterEach)
const render = (locale = 'pt-BR') =>
  mount(CinemaFeature, {
    attachTo: document.body,
    global: {
      plugins: [createI18n({ legacy: false, locale, messages: { 'pt-BR': ptBR, en, es } })],
    },
  })
const total = () => getByTestId('vue-orbit-cinema-total').text().replace(/\s/g, '')

it('mostra a sessão inicial e recalcula ingressos e combos sem pagamento real', async () => {
  render()
  expect(total()).toBe('R$52,00')
  expect(getByTestId('vue-orbit-cinema-selected-seats').text()).toBe('B7, B8')
  expect(getByTestId('vue-orbit-cinema-seat-a2').attributes('disabled')).toBeDefined()
  await getByTestId('vue-orbit-cinema-movie-mavka').trigger('click')
  expect(total()).toBe('R$52,00')
  await getByTestId('vue-orbit-cinema-seat-b7').trigger('click')
  expect(total()).toBe('R$26,00')
  await getByTestId('vue-orbit-cinema-seat-b7').trigger('click')
  await getByTestId('vue-orbit-cinema-snack-add-classic').trigger('click')
  expect(total()).toBe('R$74,00')
  await getByTestId('vue-orbit-cinema-snack-add-classic').trigger('click')
  await getByTestId('vue-orbit-cinema-snack-add-double').trigger('click')
  expect(total()).toBe('R$124,00')
  expect(getByTestId('vue-orbit-cinema-snack-count-classic').text()).toBe('(2)')
  await getByTestId('vue-orbit-cinema-book').trigger('click')
  expect(getByTestId('vue-orbit-cinema-book').attributes('disabled')).toBeDefined()
  expect(getByTestId('vue-orbit-cinema-success').text()).toContain('Nenhum pagamento')
  auditTestIds()
  await getByTestId('vue-orbit-cinema-snacks-clear').trigger('click')
  expect(total()).toBe('R$52,00')
  expect(queryByTestId('vue-orbit-cinema-success')).toBeNull()
  await getByTestId('vue-orbit-cinema-snack-add-double').trigger('click')
  expect(getByTestId('vue-orbit-cinema-snack-count-double').text()).toBe('(1)')
  await getByTestId('vue-orbit-cinema-book').trigger('click')
  await getByTestId('vue-orbit-cinema-snack-add-double').trigger('click')
  expect(queryByTestId('vue-orbit-cinema-success')).toBeNull()
  await getByTestId('vue-orbit-cinema-snacks-clear').trigger('click')
  await getByTestId('vue-orbit-cinema-seats-clear').trigger('click')
  expect(getByTestId('vue-orbit-cinema-book').attributes('disabled')).toBeDefined()
  expect(getByTestId('vue-orbit-cinema-seats-clear').attributes('disabled')).toBeDefined()
  expect(total()).toBe('R$0,00')
  await getByTestId('vue-orbit-cinema-seat-a1').trigger('click')
  expect(total()).toBe('R$26,00')
  await getByTestId('vue-orbit-cinema-book').trigger('click')
  await getByTestId('vue-orbit-cinema-seat-a1').trigger('click')
  expect(queryByTestId('vue-orbit-cinema-success')).toBeNull()
})

it('isola assentos por filme e horário e mantém os links laterais acessíveis', async () => {
  render()
  await getByTestId('vue-orbit-cinema-movie-scream').trigger('click')
  expect(getByTestId('vue-orbit-cinema-hero').text()).toContain('Scream VI')
  expect(getByTestId('vue-orbit-cinema-book').attributes('disabled')).toBeDefined()
  await getByTestId('vue-orbit-cinema-seat-b1').trigger('click')
  await getByTestId('vue-orbit-cinema-session').trigger('keydown', { key: 'Enter' })
  await flushPromises()
  expect(getByTestId('vue-orbit-cinema-session-menu').attributes('role')).toBe('listbox')
  auditTestIds()
  await getByTestId('vue-orbit-cinema-session-option-evening').trigger('keydown', { key: 'Enter' })
  await flushPromises()
  expect(getByTestId('vue-orbit-cinema-ticket').text()).toContain('19:30')
  expect(getByTestId('vue-orbit-cinema-selected-seats').text()).toBe('Escolha seus lugares')
  await getByTestId('vue-orbit-cinema-session').trigger('keydown', { key: 'Enter' })
  await flushPromises()
  await getByTestId('vue-orbit-cinema-session-option-afternoon').trigger('keydown', {
    key: 'Enter',
  })
  await flushPromises()
  expect(getByTestId('vue-orbit-cinema-ticket').text()).toContain('14:00')
  await getByTestId('vue-orbit-cinema-snacks-link').trigger('click')
  expect(document.activeElement).toBe(getByTestId('vue-orbit-cinema-snacks').element)
  await getByTestId('vue-orbit-cinema-ticket-link').trigger('click')
  expect(document.activeElement).toBe(getByTestId('vue-orbit-cinema-ticket').element)
  await flushPromises()
  auditTestIds()
})

it('combina pesquisa e favoritos e permite recuperar a lista vazia', async () => {
  const wrapper = render()
  const count = () => getAllByTestId(/^vue-orbit-cinema-movie-/, wrapper.element).length
  expect(count()).toBe(5)
  await getByTestId('vue-orbit-cinema-favorites').trigger('click')
  expect(getByTestId('vue-orbit-cinema-empty').text()).toContain('Nenhum filme')
  await getByTestId('vue-orbit-cinema-favorite-toggle').trigger('click')
  expect(count()).toBe(1)
  await getByTestId('vue-orbit-cinema-search').setValue('  SCREAM  ')
  expect(count()).toBe(0)
  await getByTestId('vue-orbit-cinema-clear').trigger('click')
  expect(count()).toBe(5)
  await getByTestId('vue-orbit-cinema-search').setValue('  SCREAM  ')
  expect(count()).toBe(1)
  await getByTestId('vue-orbit-cinema-home').trigger('click')
  expect(count()).toBe(5)
  await getByTestId('vue-orbit-cinema-favorites').trigger('click')
  await getByTestId('vue-orbit-cinema-favorites').trigger('click')
  expect(count()).toBe(5)
  await getByTestId('vue-orbit-cinema-favorite-toggle').trigger('click')
  expect(getByTestId('vue-orbit-cinema-favorite-toggle').attributes('aria-pressed')).toBe('false')
  auditTestIds()
})

it.each([
  ['en', 'Search for a movie', 'Reserve'],
  ['es', 'Buscar una película', 'Reservar'],
])('traduz Cinema em %s', (locale, placeholder, book) => {
  render(locale)
  expect(getByTestId('vue-orbit-cinema-search').attributes('placeholder')).toBe(placeholder)
  expect(getByTestId('vue-orbit-cinema-book').text()).toBe(book)
})
