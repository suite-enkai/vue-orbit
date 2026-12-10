import { getByTestId } from '@/test-utils/selectors'
import { mount, flushPromises } from '@vue/test-utils'
import { describe, it, expect, vi, afterEach } from 'vite-plus/test'
import TheAppError from '../TheAppError/TheAppError.vue'

afterEach(() => vi.unstubAllGlobals())

describe('TheAppError', () => {
  it.each([
    'onFetchError@http://localhost/app.js:10:5',
    'Error: Serviço indisponível\n    at onFetchError (http://localhost/app.js:10:5)',
  ])('inclui a mensagem nos detalhes sem duplicar o cabeçalho: %s', (stack) => {
    const error = new Error('Serviço indisponível')
    error.stack = stack
    const wrapper = mount(TheAppError, { props: { testScope: 'test', error } })
    const details = getByTestId('vue-orbit-error-test-details', wrapper.element).text()
    expect(details).toContain('Error: Serviço indisponível')
    expect(details).toContain('onFetchError')
    expect(details.match(/Error: Serviço indisponível/g)).toHaveLength(1)
  })

  it('preserva detalhes explícitos mesmo quando existe stack', () => {
    const wrapper = mount(TheAppError, {
      props: { testScope: 'test', error: new Error('Falha'), details: 'Detalhes fornecidos' },
    })
    expect(getByTestId('vue-orbit-error-test-details', wrapper.element).text()).toBe(
      'Detalhes fornecidos',
    )
  })

  it.each([
    [{ message: ['Mensagem explícita', ''] }, 'Mensagem explícita'],
    [{ error: { issues: [{ path: ['title'], message: 'Obrigatório' }] } }, 'title: Obrigatório'],
    [
      { error: { response: { data: { message: 'Servidor indisponível' } } } },
      'Servidor indisponível',
    ],
    [{ error: new Error('Falha') }, 'Falha'],
    [{ error: 'Sem conexão' }, 'Sem conexão'],
    [{}, 'Algo inesperado aconteceu.'],
  ])('apresenta mensagens acessíveis: %j', (props, message) => {
    const wrapper = mount(TheAppError, { props: { testScope: 'test', ...props } })
    expect(getByTestId('vue-orbit-error-test-root', wrapper.element).text()).toContain(message)
    expect(getByTestId('vue-orbit-error-test-root', wrapper.element).attributes('role')).toBe(
      'alert',
    )
  })

  it('emite as ações de tentar novamente e fechar usando Button', async () => {
    const wrapper = mount(TheAppError, {
      props: { testScope: 'test', showRetry: true, dismissible: true, showCopy: false },
    })
    await getByTestId('vue-orbit-error-test-retry', wrapper.element).trigger('click')
    await getByTestId('vue-orbit-error-test-close', wrapper.element).trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
    expect(wrapper.emitted('close')).toHaveLength(1)
  })

  it('copia detalhes e desabilita a ação enquanto aguarda', async () => {
    let resolve!: () => void
    const writeText = vi.fn<(text: string) => Promise<void>>(
      () =>
        new Promise<void>((done) => {
          resolve = done
        }),
    )
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const wrapper = mount(TheAppError, {
      props: { testScope: 'test', message: 'Falha', details: 'Detalhes técnicos' },
    })
    const button = getByTestId('vue-orbit-error-test-copy', wrapper.element)
    await button.trigger('click')
    expect(button.attributes('disabled')).toBeDefined()
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Detalhes técnicos'))
    resolve()
    await flushPromises()
    expect(wrapper.emitted('copied')).toHaveLength(1)
    expect(button.attributes('disabled')).toBeUndefined()
  })

  it('cobre variantes visuais, formatos alternativos de erro e fallback para objeto circular', () => {
    const circular: Record<string, unknown> = {}
    circular.self = circular

    const banner = mount(TheAppError, {
      props: {
        testScope: 'banner',
        variant: 'banner',
        compact: true,
        showIcon: false,
        error: circular,
      },
    })
    expect(getByTestId('vue-orbit-error-banner-root', banner.element).classes()).toContain('w-full')
    expect(getByTestId('vue-orbit-error-banner-details', banner.element).text()).toContain(
      '[object Object]',
    )

    const inline = mount(TheAppError, {
      props: {
        testScope: 'inline',
        variant: 'inline',
        error: {
          issues: ['invalido', { path: [], message: 'Sem caminho' }, { path: ['a'], message: 123 }],
        },
      },
    })
    expect(getByTestId('vue-orbit-error-inline-root', inline.element).text()).toContain(
      'Sem caminho',
    )

    const emptyIssues = mount(TheAppError, {
      props: {
        testScope: 'empty-issues',
        error: { issues: [], response: { data: { detail: 'Detalhe HTTP' } } },
      },
    })
    expect(getByTestId('vue-orbit-error-empty-issues-root', emptyIssues.element).text()).toContain(
      'Detalhe HTTP',
    )

    const axiosErrorField = mount(TheAppError, {
      props: {
        testScope: 'axios-error',
        error: { response: { data: { error: 'Erro API' } } },
      },
    })
    expect(
      getByTestId('vue-orbit-error-axios-error-root', axiosErrorField.element).text(),
    ).toContain('Erro API')

    const customStack = mount(TheAppError, {
      props: {
        testScope: 'custom-stack',
        error: { stack: 'stack-only', name: 42, message: 99 },
      },
    })
    expect(
      getByTestId('vue-orbit-error-custom-stack-details', customStack.element).text(),
    ).toContain('Error\nstack-only')
  })
})
