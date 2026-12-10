import { mount } from '@vue/test-utils'
import { defineComponent, nextTick, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import AnimatedNumber from '../AnimatedNumber.vue'

const animationControls = await vi.hoisted(async () => {
  const { ref } = await import('vue')
  return {
    reduced: ref(false),
    calls: [] as Array<{
      from: number
      to: number
      options: { onUpdate?: (v: number) => void; onComplete?: () => void }
      stop: ReturnType<typeof vi.fn<() => void>>
    }>,
  }
})

vi.mock('motion-v', async (original) => {
  const actual = await original<typeof import('motion-v')>()
  return {
    ...actual,
    useReducedMotion: () => animationControls.reduced,
    animate: (
      from: number,
      to: number,
      options: { onUpdate?: (v: number) => void; onComplete?: () => void },
    ) => {
      const stop = vi.fn<() => void>()
      animationControls.calls.push({ from, to, options, stop })
      return { stop }
    },
  }
})

beforeEach(() => {
  animationControls.reduced.value = false
  animationControls.calls.length = 0
  vi.stubGlobal('IntersectionObserver', class {})
})

afterEach(() => {
  vi.unstubAllGlobals()
})

const formatInt = (value: number) => String(Math.round(value))

function mountCounter(initialValue: number, initialActive?: boolean) {
  const value = ref(initialValue)
  const active = ref(initialActive)
  const wrapper = mount(
    defineComponent({
      components: { AnimatedNumber },
      setup: () => ({ value, active, formatInt }),
      template:
        initialActive === undefined
          ? '<AnimatedNumber :value="value" :format="formatInt" />'
          : '<AnimatedNumber :value="value" :active="active" :format="formatInt" />',
    }),
  )
  return { wrapper, value, active }
}

describe('AnimatedNumber', () => {
  it('anima da base até o alvo ao revelar, interpola ao atualizar e respeita redução de movimento', async () => {
    const { wrapper, value, active } = mountCounter(262, false)
    expect(wrapper.text()).toBe('0')

    active.value = true
    await nextTick()
    expect(animationControls.calls).toHaveLength(1)
    expect(animationControls.calls[0]!.from).toBe(0)
    expect(animationControls.calls[0]!.to).toBe(262)

    animationControls.calls[0]!.options.onUpdate?.(131)
    await nextTick()
    expect(wrapper.text()).toBe('131')

    animationControls.calls[0]!.options.onComplete?.()
    await nextTick()
    expect(wrapper.text()).toBe('262')

    // Atualiza o valor enquanto ativo -> anima do valor atual para o novo
    value.value = 28
    await nextTick()
    expect(animationControls.calls).toHaveLength(2)
    expect(animationControls.calls[1]!.from).toBe(262)
    expect(animationControls.calls[1]!.to).toBe(28)

    // Ativar movimento reduzido no meio cancela e fixa no alvo
    animationControls.reduced.value = true
    await nextTick()
    expect(animationControls.calls[1]!.stop).toHaveBeenCalledOnce()
    expect(wrapper.text()).toBe('28')

    // Desativar movimento reduzido sem alterar o alvo mantém o valor estável
    animationControls.reduced.value = false
    await nextTick()
    expect(animationControls.calls).toHaveLength(2)
    expect(wrapper.text()).toBe('28')

    // Esconder reseta para 0
    active.value = false
    await nextTick()
    expect(wrapper.text()).toBe('0')

    // Mesmo valor (0 -> 0) não dispara animação desnecessária
    value.value = 0
    await nextTick()
    active.value = true
    await nextTick()
    expect(animationControls.calls).toHaveLength(2)
    expect(wrapper.text()).toBe('0')

    wrapper.unmount()
  })

  it('mostra o valor imediato sem IntersectionObserver ou quando movimento reduzido já está ativo', async () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const { wrapper, value } = mountCounter(69, false)
    expect(wrapper.text()).toBe('69')
    value.value = 99
    await nextTick()
    expect(wrapper.text()).toBe('99')
    expect(animationControls.calls).toHaveLength(0)
    wrapper.unmount()

    vi.stubGlobal('IntersectionObserver', class {})
    animationControls.reduced.value = true
    const { wrapper: reducedWrapper } = mountCounter(10, false)
    expect(reducedWrapper.text()).toBe('10')
    reducedWrapper.unmount()
  })

  it('usa prop active verdadeira por padrão e interrompe animação ativa ao desmontar', async () => {
    const { wrapper } = mountCounter(50)
    expect(wrapper.text()).toBe('50')
    wrapper.unmount()

    const { wrapper: animatedWrapper, active } = mountCounter(50, false)
    active.value = true
    await nextTick()
    expect(animationControls.calls).toHaveLength(1)
    animatedWrapper.unmount()
    expect(animationControls.calls[0]!.stop).toHaveBeenCalledOnce()
  })
})
