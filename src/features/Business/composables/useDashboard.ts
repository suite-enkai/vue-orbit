import { computed, ref, toValue, type MaybeRefOrGetter } from 'vue'
import type { Dashboard, DepartmentId, MonthlySummary } from '../schemas/dashboard'

export function useDashboard(source: MaybeRefOrGetter<Dashboard | undefined>) {
  const department = ref<DepartmentId | 'all'>('all')
  const period = ref('6')
  const data = computed(() => toValue(source))
  const departments = computed(() =>
    (data.value?.departments ?? []).filter(
      (item) => department.value === 'all' || item.id === department.value,
    ),
  )
  const jobs = computed(() =>
    (data.value?.jobs ?? []).filter(
      (item) => department.value === 'all' || item.department === department.value,
    ),
  )
  const jobIds = computed(() => new Set(jobs.value.map((item) => item.id)))
  const candidates = computed(() =>
    (data.value?.candidates ?? []).filter((item) => jobIds.value.has(item.jobId)),
  )
  const onboarding = computed(() =>
    (data.value?.onboarding ?? []).filter((item) => jobIds.value.has(item.jobId)),
  )
  const interviews = computed(() =>
    (data.value?.interviews ?? []).filter((item) =>
      candidates.value.some((candidate) => candidate.id === item.candidateId),
    ),
  )
  const monthKeys = computed(() =>
    [...new Set(data.value?.months.map((item) => item.month) ?? [])]
      .sort()
      .slice(-Number(period.value)),
  )
  const months = computed(() =>
    (data.value?.months ?? []).filter(
      (item) =>
        monthKeys.value.includes(item.month) &&
        (department.value === 'all' || item.department === department.value),
    ),
  )
  const chart = computed<MonthlySummary[]>(() =>
    monthKeys.value.map((month) => ({
      month,
      hires: months.value
        .filter((item) => item.month === month)
        .reduce((sum, item) => sum + item.hires, 0),
      target: months.value
        .filter((item) => item.month === month)
        .reduce((sum, item) => sum + item.target, 0),
    })),
  )
  const totals = computed(() => {
    const employees = departments.value.reduce((sum, item) => sum + item.employees, 0)
    return {
      employees,
      vacancies: jobs.value
        .filter((item) => item.status === 'open')
        .reduce((sum, item) => sum + item.openings, 0),
      retention: employees
        ? departments.value.reduce((sum, item) => sum + item.retention * item.employees, 0) /
          employees
        : 0,
      hires: months.value.reduce((sum, item) => sum + item.hires, 0),
    }
  })
  const pipeline = computed(() =>
    (['applications', 'screened', 'interviews', 'offers', 'hires'] as const).map((id) => ({
      id,
      value: months.value.reduce((sum, item) => sum + item[id], 0),
    })),
  )
  return {
    department,
    period,
    departments,
    jobs,
    candidates,
    onboarding,
    interviews,
    chart,
    totals,
    pipeline,
  }
}
