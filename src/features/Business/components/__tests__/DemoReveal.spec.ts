import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { auditTestIds, getByTestId } from '@/test-utils/selectors'
import { provideDemoRevealSequence } from '../../composables/useDemoRevealSequence'
import DemoReveal from '../DemoReveal.vue'

const controls = await vi.hoisted(async () => {
  const { ref } = await import('vue')
  return { reduced: ref(false), visible: [] as ReturnType<typeof ref<boolean>>[] }
})
vi.mock('motion-v', async (original) => {
  const actual = await original<typeof import('motion-v')>()
  const { ref } = await import('vue')
  return {
    ...actual,
    useReducedMotion: () => controls.reduced,
    useInView: () => {
      const value = ref(false)
      controls.visible.push(value)
      return value
    },
  }
})
beforeEach(() => {
  vi.useFakeTimers()
  controls.reduced.value = false
  controls.visible.length = 0
  vi.stubGlobal('IntersectionObserver', class {})
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})
const render = () =>
  mount(DemoReveal, {
    props: { region: 'test-card', title: 'Card' },
    slots: { default: '<button>Action</button>' },
  })

describe('DemoReveal', () => {
  it('aguarda exatamente 300 ms e revela apenas a instância visível, uma vez', async () => {
    const wrapper = mount(
      defineComponent({
        components: { DemoReveal },
        template:
          '<div><DemoReveal region="test-first" title="First">Content</DemoReveal><DemoReveal region="test-second" title="Second">Content</DemoReveal></div>',
      }),
    )
    const first = getByTestId('vue-orbit-demo-reveal-test-first', wrapper.element)
    const second = getByTestId('vue-orbit-demo-reveal-test-second', wrapper.element)
    expect(first.attributes('aria-busy')).toBe('true')
    expect(
      getByTestId('vue-orbit-demo-reveal-test-first-content', wrapper.element).attributes('inert'),
    ).toBeDefined()
    controls.visible[0]!.value = true
    await nextTick()
    await vi.advanceTimersByTimeAsync(299)
    expect(first.attributes('aria-busy')).toBe('true')
    await vi.advanceTimersByTimeAsync(1)
    expect(first.attributes('aria-busy')).toBe('false')
    expect(second.attributes('aria-busy')).toBe('true')
    controls.visible[0]!.value = false
    await nextTick()
    expect(first.attributes('aria-busy')).toBe('false')
    auditTestIds(wrapper.element)
    wrapper.unmount()
  })

  it('sequencia blocos visíveis simultaneamente respeitando order e limpa pendentes ao focar ou desmontar', async () => {
    const orderLog: string[] = []
    const wrapper = mount(
      defineComponent({
        components: { DemoReveal },
        setup() {
          provideDemoRevealSequence({ baseDelay: 300, stepDelay: 100 })
          return { orderLog }
        },
        template: `
          <div>
            <DemoReveal region="seq-third" :order="3" title="Third">
              <template #default="{ revealed }"><span>{{ revealed ? 'on' : 'off' }}</span></template>
            </DemoReveal>
            <DemoReveal region="seq-first" :order="1" title="First">First</DemoReveal>
            <DemoReveal region="seq-second" :order="2" title="Second">Second</DemoReveal>
            <DemoReveal region="seq-fourth" :order="4" title="Fourth">Fourth</DemoReveal>
          </div>
        `,
      }),
    )
    const first = getByTestId('vue-orbit-demo-reveal-seq-first', wrapper.element)
    const second = getByTestId('vue-orbit-demo-reveal-seq-second', wrapper.element)
    const third = getByTestId('vue-orbit-demo-reveal-seq-third', wrapper.element)
    const fourth = getByTestId('vue-orbit-demo-reveal-seq-fourth', wrapper.element)

    // Ficam visíveis fora de ordem e em momentos distintos antes da janela de 300 ms
    controls.visible[0]!.value = true
    await nextTick()
    await vi.advanceTimersByTimeAsync(40)
    controls.visible[2]!.value = true
    await nextTick()
    await vi.advanceTimersByTimeAsync(40)
    controls.visible[1]!.value = true
    await nextTick()

    await vi.advanceTimersByTimeAsync(219)
    expect(first.attributes('aria-busy')).toBe('true')
    expect(second.attributes('aria-busy')).toBe('true')
    expect(third.attributes('aria-busy')).toBe('true')

    // 300ms -> order 1
    await vi.advanceTimersByTimeAsync(1)
    expect(first.attributes('aria-busy')).toBe('false')
    expect(second.attributes('aria-busy')).toBe('true')
    expect(third.attributes('aria-busy')).toBe('true')

    // 400ms -> order 2
    await vi.advanceTimersByTimeAsync(100)
    expect(second.attributes('aria-busy')).toBe('false')
    expect(third.attributes('aria-busy')).toBe('true')

    // 500ms -> order 3
    await vi.advanceTimersByTimeAsync(100)
    expect(third.attributes('aria-busy')).toBe('false')
    expect(third.text()).toContain('on')

    // Bloco posterior após pausa longa reinicia a onda a partir de 300 ms
    await vi.advanceTimersByTimeAsync(2000)
    controls.visible[3]!.value = true
    await nextTick()
    await vi.advanceTimersByTimeAsync(299)
    expect(fourth.attributes('aria-busy')).toBe('true')
    await vi.advanceTimersByTimeAsync(1)
    expect(fourth.attributes('aria-busy')).toBe('false')

    auditTestIds(wrapper.element)
    wrapper.unmount()
  })

  it('mantém ordem de chegada quando itens compartilham o mesmo order', async () => {
    const wrapper = mount(
      defineComponent({
        components: { DemoReveal },
        setup() {
          provideDemoRevealSequence()
          return {}
        },
        template: `
          <div>
            <DemoReveal region="tie-a" :order="1" title="A">A</DemoReveal>
            <DemoReveal region="tie-b" :order="1" title="B">B</DemoReveal>
          </div>
        `,
      }),
    )
    const a = getByTestId('vue-orbit-demo-reveal-tie-a', wrapper.element)
    const b = getByTestId('vue-orbit-demo-reveal-tie-b', wrapper.element)
    controls.visible[0]!.value = true
    controls.visible[1]!.value = true
    await nextTick()
    await vi.advanceTimersByTimeAsync(300)
    expect(a.attributes('aria-busy')).toBe('false')
    expect(b.attributes('aria-busy')).toBe('true')
    await vi.advanceTimersByTimeAsync(105)
    expect(b.attributes('aria-busy')).toBe('false')
    wrapper.unmount()
  })

  it('cancela entrada enfileirada ao focar antes do flush e ao desmontar durante espera', async () => {
    const show = ref(true)
    const wrapper = mount(
      defineComponent({
        components: { DemoReveal },
        setup() {
          provideDemoRevealSequence({ baseDelay: 300, stepDelay: 100 })
          return { show }
        },
        template: `
          <div v-if="show">
            <DemoReveal region="cancel-focus" :order="1" title="Focus">Focus</DemoReveal>
            <DemoReveal region="cancel-unmount" :order="2" title="Unmount">Unmount</DemoReveal>
          </div>
        `,
      }),
    )
    controls.visible[0]!.value = true
    await nextTick()
    // Foca antes do microtask flush cancelar o slot e liberar imediatamente
    await getByTestId('vue-orbit-demo-reveal-cancel-focus', wrapper.element).trigger('focus')
    await Promise.resolve()
    expect(
      getByTestId('vue-orbit-demo-reveal-cancel-focus', wrapper.element).attributes('aria-busy'),
    ).toBe('false')

    controls.visible[1]!.value = true
    await nextTick()
    await Promise.resolve()
    show.value = false
    await nextTick()
    await vi.advanceTimersByTimeAsync(500)
    expect(wrapper.html()).toBe('<!--v-if-->')
    wrapper.unmount()
  })

  it('libera imediatamente pelo foco de teclado', async () => {
    const wrapper = render()
    await getByTestId('vue-orbit-demo-reveal-test-card', wrapper.element).trigger('focus')
    expect(
      getByTestId('vue-orbit-demo-reveal-test-card-content', wrapper.element).attributes('inert'),
    ).toBeUndefined()
    wrapper.unmount()
  })
  it('libera sem rolagem ou espera ao ativar movimento reduzido', async () => {
    const wrapper = render()
    controls.reduced.value = true
    await nextTick()
    expect(
      getByTestId('vue-orbit-demo-reveal-test-card', wrapper.element).attributes('aria-busy'),
    ).toBe('false')
    wrapper.unmount()
  })
  it('mantém conteúdo disponível quando IntersectionObserver não existe', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const wrapper = render()
    expect(
      getByTestId('vue-orbit-demo-reveal-test-card', wrapper.element).attributes('aria-busy'),
    ).toBe('false')
    wrapper.unmount()
  })
})
