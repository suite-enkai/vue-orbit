import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { ZodError } from 'zod'
import { fetchDashboard } from '../demo'
import { dashboardData } from '@/mocks/demo/data'
import env from '@/shared/env'

afterEach(() => vi.unstubAllGlobals())

describe('fetchDashboard', () => {
  it('usa a URL configurada e valida o contrato completo', async () => {
    const fetch = vi.fn<typeof globalThis.fetch>().mockResolvedValue(Response.json(dashboardData))
    vi.stubGlobal('fetch', fetch)
    await expect(fetchDashboard()).resolves.toEqual(dashboardData)
    const [url, options] = fetch.mock.calls[0]!
    expect(url).toBe(`${env.API_URL.replace(/\/$/, '')}/demo/dashboard`)
    expect(new Headers(options?.headers).get('Accept')).toBe('application/json')
  })

  it.each([
    { ...dashboardData, candidates: [{ ...dashboardData.candidates[0], stage: 'invalid' }] },
    { ...dashboardData, departments: [{ id: 'engineering', employees: -1, retention: 105 }] },
    { ...dashboardData, months: [{ ...dashboardData.months[0], month: '2026-99' }] },
    null,
  ])('rejeita um contrato inválido', async (body) => {
    vi.stubGlobal('fetch', vi.fn<typeof globalThis.fetch>().mockResolvedValue(Response.json(body)))
    await expect(fetchDashboard()).rejects.toThrow(ZodError)
  })

  it.each(['departments', 'jobs', 'candidates', 'interviews', 'onboarding', 'months'] as const)(
    'rejeita identificadores duplicados em %s',
    async (collection) => {
      const body = {
        ...dashboardData,
        [collection]: [dashboardData[collection][0], dashboardData[collection][0]],
      }
      vi.stubGlobal(
        'fetch',
        vi.fn<typeof globalThis.fetch>().mockResolvedValue(Response.json(body)),
      )
      await expect(fetchDashboard()).rejects.toMatchObject({
        issues: [expect.objectContaining({ path: [collection, 1] })],
      })
    },
  )

  it('rejeita tarefas repetidas dentro da mesma pessoa', async () => {
    const body = structuredClone(dashboardData)
    const person = body.onboarding[0]!
    person.tasks = [person.tasks[0]!, person.tasks[0]!]
    vi.stubGlobal('fetch', vi.fn<typeof globalThis.fetch>().mockResolvedValue(Response.json(body)))
    await expect(fetchDashboard()).rejects.toMatchObject({
      issues: [expect.objectContaining({ path: ['onboarding', 0, 'tasks', 1] })],
    })
  })

  it('propaga erros HTTP, statusText, erro de rede e mensagem padrão', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn<typeof globalThis.fetch>()
        .mockResolvedValueOnce(Response.json({ message: 'Unavailable' }, { status: 503 }))
        .mockResolvedValueOnce(new Response('not json', { status: 502, statusText: 'Bad Gateway' }))
        .mockRejectedValueOnce(new Error('Network down'))
        .mockRejectedValueOnce(''),
    )
    await expect(fetchDashboard()).rejects.toThrow('Unavailable')
    await expect(fetchDashboard()).rejects.toThrow('Bad Gateway')
    await expect(fetchDashboard()).rejects.toThrow('Network down')
    await expect(fetchDashboard()).rejects.toThrow('Não foi possível concluir a requisição')
  })
})
