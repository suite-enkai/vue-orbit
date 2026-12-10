import { useFetch } from '@/shared/composables/useFetch'
import { DashboardSchema } from '../schemas/dashboard'

export async function fetchDashboard() {
  const { data, error } = await useFetch('/demo/dashboard').get().json<unknown>()
  if (error.value) throw error.value
  return DashboardSchema.parse(data.value)
}
