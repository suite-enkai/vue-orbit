import { mount } from '@vue/test-utils'
import { defineComponent, h, nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { useTheme } from '../useTheme'

let cleanup: (() => void) | undefined
let systemDark = false
let listeners: Set<(event: MediaQueryListEvent) => void>

beforeEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
  systemDark = false
  listeners = new Set()
  vi.stubGlobal(
    'matchMedia',
    vi.fn<(query: string) => MediaQueryList>().mockImplementation(
      (query) =>
        ({
          media: query,
          get matches() {
            return query.includes('dark') && systemDark
          },
          addEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) =>
            listeners.add(listener),
          removeEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) =>
            listeners.delete(listener),
        }) as unknown as MediaQueryList,
    ),
  )
})

afterEach(() => {
  cleanup?.()
  vi.unstubAllGlobals()
  localStorage.clear()
  document.documentElement.className = ''
  document.documentElement.style.colorScheme = ''
})

function render() {
  let result!: ReturnType<typeof useTheme>
  const wrapper = mount(
    defineComponent({
      setup() {
        result = useTheme()
        return () => h('div')
      },
    }),
  )
  cleanup = () => wrapper.unmount()
  return result
}

async function changeSystem(dark: boolean) {
  systemDark = dark
  listeners.forEach((listener) => listener({ matches: dark } as MediaQueryListEvent))
  await nextTick()
}

describe('useTheme', () => {
  it('acompanha mudanças do sistema no modo automático', async () => {
    const { theme } = render()
    expect(theme.value).toBe('auto')
    await changeSystem(true)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.style.colorScheme).toBe('dark')
    await changeSystem(false)
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('preserva claro explícito mesmo com o sistema escuro', async () => {
    systemDark = true
    localStorage.setItem('theme.mode', 'light')
    const { theme } = render()
    await nextTick()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    theme.value = 'dark'
    await nextTick()
    expect(localStorage.getItem('theme.mode')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    await changeSystem(false)
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    theme.value = 'auto'
    await nextTick()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('migra a preferência anterior e prioriza a nova quando existir', () => {
    localStorage.setItem('theme.dark', '1')
    const first = render()
    expect(first.theme.value).toBe('dark')
    cleanup?.()
    localStorage.clear()
    localStorage.setItem('theme.dark', '0')
    expect(render().theme.value).toBe('light')
    cleanup?.()
    localStorage.setItem('theme.mode', 'light')
    expect(render().theme.value).toBe('light')
  })

  it('volta ao sistema se o valor salvo for inválido ou o storage lançar erro', () => {
    localStorage.setItem('theme.mode', 'invalid')
    expect(render().theme.value).toBe('auto')
    cleanup?.()
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(render().theme.value).toBe('auto')
    vi.restoreAllMocks()
  })
})
