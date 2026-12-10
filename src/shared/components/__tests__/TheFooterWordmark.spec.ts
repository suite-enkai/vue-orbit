import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { auditTestIds, getByTestId } from '@/test-utils/selectors'
import { TheFooterWordmark } from '../TheFooterWordmark'

let height = 3000
let viewport = 1000
let top = 0
let wrapper: ReturnType<typeof mount>
const fill = () => getByTestId('vue-orbit-footer-wordmark', wrapper.element).attributes('data-fill')
async function wheel(deltaY: number, options: WheelEventInit = {}) {
  window.dispatchEvent(new WheelEvent('wheel', { deltaY, ...options }))
  await nextTick()
}
async function touch(type: string, y?: number) {
  const event = new Event(type)
  Object.defineProperty(event, 'touches', { value: y === undefined ? [] : [{ clientY: y }] })
  window.dispatchEvent(event)
  await nextTick()
}

beforeEach(() => {
  height = 3000
  viewport = 1000
  top = 0
  vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockImplementation(() => height)
  vi.spyOn(window, 'innerHeight', 'get').mockImplementation(() => viewport)
  vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => top)
  wrapper = mount(TheFooterWordmark)
})
afterEach(() => {
  if (wrapper.exists()) wrapper.unmount()
  vi.restoreAllMocks()
})

describe('TheFooterWordmark', () => {
  it('carrega somente depois do fim e preenche de baixo para cima até 100%', async () => {
    expect(fill()).toBe('0')
    await wheel(120)
    expect(fill()).toBe('0')
    top = 1998
    await wheel(120)
    expect(fill()).toBe('0')
    top = 1999.5
    await wheel(120)
    expect(fill()).toBe('10')
    expect(
      getByTestId('vue-orbit-footer-wordmark-fill', wrapper.element).attributes('style'),
    ).toContain('--wordmark-fill: 10%')
    await wheel(1200)
    expect(fill()).toBe('100')
    await wheel(1200)
    expect(fill()).toBe('100')
    expect(
      getByTestId('vue-orbit-footer-wordmark', wrapper.element).attributes('aria-hidden'),
    ).toBe('true')
    auditTestIds(wrapper.element)
    await wheel(-120)
    expect(fill()).toBe('0')
  })

  it('revela o estilo sunset somente após 50% e completa a transformação aos 100%', async () => {
    top = 2000
    const root = () => getByTestId('vue-orbit-footer-wordmark', wrapper.element)
    const sunset = () => getByTestId('vue-orbit-footer-wordmark-sunset', wrapper.element)
    expect(root().attributes('data-transformation')).toBe('0')
    await wheel(600)
    expect(fill()).toBe('50')
    expect(root().attributes('data-transformation')).toBe('0')
    expect(sunset().attributes('style')).toContain('--sunset-opacity: 0')
    await wheel(300)
    expect(fill()).toBe('75')
    expect(root().attributes('data-transformation')).toBe('50')
    expect(sunset().attributes('style')).toContain('--sunset-opacity: 0.5')
    expect(sunset().attributes('style')).toContain('--wordmark-mask: inset(')
    await wheel(300)
    expect(root().attributes('data-transformation')).toBe('100')
    expect(sunset().attributes('style')).toContain('--sunset-opacity: 1')
    expect(sunset().attributes('style')).toContain('--wordmark-mask: none')
    expect(
      getByTestId('vue-orbit-footer-wordmark-fill', wrapper.element).attributes('style'),
    ).toContain('--wordmark-mask: none')
    await wheel(-120)
    expect(root().attributes('data-transformation')).toBe('0')
  })

  it('normaliza linhas e páginas, ignora zoom e rolagem horizontal e trata página curta', async () => {
    top = 2000
    await wheel(120, { ctrlKey: true })
    await wheel(120, { deltaX: 200 })
    expect(fill()).toBe('0')
    await wheel(3, { deltaMode: 1 })
    expect(fill()).toBe('4')
    await wheel(1, { deltaMode: 2 })
    expect(fill()).toBe('87')
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(fill()).toBe('87')
    viewport = 4000
    window.dispatchEvent(new Event('resize'))
    await nextTick()
    expect(fill()).toBe('0')
    await wheel(1200)
    expect(fill()).toBe('0')
  })

  it('reinicia ao subir, navegar e ao desmontar remove os eventos', async () => {
    top = 2000
    await wheel(600)
    expect(fill()).toBe('50')
    top = 1800
    window.dispatchEvent(new Event('scroll'))
    await nextTick()
    expect(fill()).toBe('0')
    top = 2000
    await wheel(600)
    window.dispatchEvent(new Event('hashchange'))
    await nextTick()
    expect(fill()).toBe('0')
    await wheel(600)
    window.dispatchEvent(new Event('popstate'))
    await nextTick()
    expect(fill()).toBe('0')
    const root = wrapper.element
    wrapper.unmount()
    await wheel(1200)
    expect(getByTestId('vue-orbit-footer-wordmark', root).attributes('data-fill')).toBe('0')
  })

  it('carrega com gesto adicional no toque e limpa gestos vazios ou encerrados', async () => {
    top = 2000
    await touch('touchmove', 500)
    expect(fill()).toBe('0')
    await touch('touchstart')
    await touch('touchmove')
    await touch('touchstart', 600)
    await touch('touchmove')
    expect(fill()).toBe('0')
    await touch('touchstart', 600)
    await touch('touchmove', 520)
    expect(fill()).toBe('20')
    await touch('touchmove', 600)
    expect(fill()).toBe('0')
    await touch('touchmove', 200)
    expect(fill()).toBe('100')
    await touch('touchend')
    await touch('touchmove', 100)
    expect(fill()).toBe('100')
    window.dispatchEvent(new Event('hashchange'))
    await nextTick()
    await touch('touchmove', 50)
    expect(fill()).toBe('0')
    await touch('touchcancel')
  })
})
