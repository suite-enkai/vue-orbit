import { describe, expect, it } from 'vite-plus/test'
import { ref } from 'vue'
import { dashboardData } from '@/mocks/demo/data'
import { useDashboard } from '../useDashboard'
import type { Dashboard } from '../../schemas/dashboard'

describe('useDashboard', () => {
  it('aplica departamento em indicadores, candidatos, agenda e onboarding', () => {
    const state = useDashboard(dashboardData)
    expect(state.totals.value.employees).toBe(262)
    expect(state.totals.value.vacancies).toBe(10)
    state.department.value = 'engineering'
    expect(state.totals.value.employees).toBe(128)
    expect(state.totals.value.vacancies).toBe(5)
    expect(state.candidates.value.every((person) => ['j1', 'j2'].includes(person.jobId))).toBe(true)
    expect(state.interviews.value.map((item) => item.candidateId)).toEqual(['c1'])
    expect(state.onboarding.value.map((person) => person.name)).toEqual(['Hugo Pereira'])
    expect(state.totals.value.retention).toBe(97.4)
  })

  it('calcula contratações, funil e gráfico no período escolhido', () => {
    const state = useDashboard(dashboardData)
    const total = state.totals.value.hires
    state.period.value = '3'
    state.department.value = 'engineering'
    expect(state.chart.value.map((month) => month.month)).toEqual(['2026-08', '2026-09', '2026-10'])
    expect(state.totals.value.hires).toBe(21)
    expect(state.chart.value.reduce((sum, month) => sum + month.hires, 0)).toBe(21)
    expect(state.pipeline.value.find((stage) => stage.id === 'hires')?.value).toBe(21)
    expect(total).toBeGreaterThan(21)
  })

  it('acompanha a chegada dos dados e trata conjuntos vazios', () => {
    const source = ref<Dashboard>()
    const state = useDashboard(source)
    expect(state.totals.value).toEqual({ employees: 0, vacancies: 0, hires: 0, retention: 0 })
    expect(state.chart.value).toEqual([])
    expect(state.candidates.value).toEqual([])
    expect(state.onboarding.value).toEqual([])
    expect(state.interviews.value).toEqual([])
    expect(state.pipeline.value.every((stage) => stage.value === 0)).toBe(true)
    source.value = dashboardData
    expect(state.totals.value.employees).toBe(262)
  })
})
