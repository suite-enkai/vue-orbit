import { mount, flushPromises } from '@vue/test-utils'
import { defineComponent } from 'vue'
import { createI18n } from 'vue-i18n'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { auditTestIds, getByTestId } from '@/test-utils/selectors'
import ptBR from '@/shared/plugins/i18n/pt-BR.json'
import en from '@/shared/plugins/i18n/en-US.json'
import es from '@/shared/plugins/i18n/es-ES.json'
import { Terminal } from '../Terminal'

const messages = { 'pt-BR': ptBR, en, es }
const code = 'vp install\nvp dev'
const i18n = (locale: keyof typeof messages = 'pt-BR') =>
  createI18n({ legacy: false, locale, messages })
const clipboard = (
  writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined),
) => {
  vi.stubGlobal('navigator', { clipboard: { writeText } })
  return writeText
}
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('Terminal', () => {
  it.each(['pt-BR', 'en', 'es'] as const)(
    'confirma apenas após copiar e traduz o resultado em %s',
    async (locale) => {
      vi.useFakeTimers()
      const write = clipboard()
      const wrapper = mount(Terminal, {
        props: { code, testScope: 'test-main', title: 'Bash' },
        global: { plugins: [i18n(locale)] },
      })
      const button = getByTestId('vue-orbit-terminal-test-main-copy', wrapper.element)
      expect(button.attributes('aria-label')).toContain('Bash')
      await button.trigger('click')
      await flushPromises()
      expect(write).toHaveBeenCalledExactlyOnceWith(code)
      expect(button.text()).toBe(messages[locale].terminal.copied)
      expect(getByTestId('vue-orbit-terminal-test-main-status', wrapper.element).text()).toBe(
        messages[locale].terminal.success,
      )
      await vi.advanceTimersByTimeAsync(2500)
      expect(button.text()).toBe(messages[locale].terminal.copy)
      auditTestIds(wrapper.element)
      wrapper.unmount()
    },
  )

  it('mantém estados independentes e permite recuperação de uma cópia negada', async () => {
    const write = clipboard(
      vi
        .fn<(text: string) => Promise<void>>()
        .mockRejectedValueOnce(new Error('denied'))
        .mockResolvedValue(undefined),
    )
    const wrapper = mount(
      defineComponent({
        components: { Terminal },
        template:
          '<div><Terminal code="bun --version" test-scope="test-bun" /><Terminal code="vp help" test-scope="test-vite" /></div>',
      }),
      { global: { plugins: [i18n()] } },
    )
    const root = wrapper.element
    await getByTestId('vue-orbit-terminal-test-bun-copy', root).trigger('click')
    await flushPromises()
    expect(getByTestId('vue-orbit-terminal-test-bun-status', root).text()).toBe(ptBR.terminal.error)
    expect(getByTestId('vue-orbit-terminal-test-vite-status', root).text()).toBe('')
    await getByTestId('vue-orbit-terminal-test-bun-copy', root).trigger('click')
    await flushPromises()
    expect(getByTestId('vue-orbit-terminal-test-bun-status', root).text()).toBe(
      ptBR.terminal.success,
    )
    expect(write).toHaveBeenCalledTimes(2)
    auditTestIds(root)
    wrapper.unmount()
  })

  it('desabilita enquanto copia e ignora a resposta de um conteúdo substituído', async () => {
    let finish!: () => void
    clipboard(
      vi.fn(
        () =>
          new Promise<void>((resolve) => {
            finish = resolve
          }),
      ),
    )
    const wrapper = mount(
      defineComponent({
        components: { Terminal },
        data: () => ({ value: code }),
        template: '<Terminal :code="value" test-scope="test-pending" />',
      }),
      { global: { plugins: [i18n()] } },
    )
    const button = getByTestId('vue-orbit-terminal-test-pending-copy', wrapper.element)
    await button.trigger('click')
    expect(button.attributes('disabled')).toBeDefined()
    expect(button.text()).toBe(ptBR.terminal.copying)
    await wrapper.setData({ value: 'vp help' })
    finish()
    await flushPromises()
    expect(getByTestId('vue-orbit-terminal-test-pending-status', wrapper.element).text()).toBe('')
    expect(button.attributes('disabled')).toBeUndefined()
    wrapper.unmount()
  })

  it('ignora erro de cópia obsoleta após trocar o código e ignora chamada duplicada pendente', async () => {
    let fail!: (error: Error) => void
    const write = clipboard(
      vi.fn(
        () =>
          new Promise<void>((_resolve, reject) => {
            fail = reject
          }),
      ),
    )
    const wrapper = mount(
      defineComponent({
        components: { Terminal },
        data: () => ({ value: code }),
        template: '<Terminal :code="value" test-scope="test-stale-error" />',
      }),
      { global: { plugins: [i18n()] } },
    )
    const button = getByTestId('vue-orbit-terminal-test-stale-error-copy', wrapper.element)
    await button.trigger('click')
    ;(button.element as HTMLButtonElement).disabled = false
    await button.trigger('click')
    expect(write).toHaveBeenCalledOnce()
    await wrapper.setData({ value: 'vp check' })
    fail(new Error('stale'))
    await flushPromises()
    expect(getByTestId('vue-orbit-terminal-test-stale-error-status', wrapper.element).text()).toBe(
      '',
    )
    wrapper.unmount()
  })

  it('informa falha quando a API de clipboard não está disponível', async () => {
    vi.stubGlobal('navigator', {})
    const wrapper = mount(Terminal, {
      props: { code, testScope: 'test-unavailable' },
      global: { plugins: [i18n()] },
    })
    await getByTestId('vue-orbit-terminal-test-unavailable-copy', wrapper.element).trigger('click')
    expect(getByTestId('vue-orbit-terminal-test-unavailable-status', wrapper.element).text()).toBe(
      ptBR.terminal.error,
    )
    wrapper.unmount()
  })
})
