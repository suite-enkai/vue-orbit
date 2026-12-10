// Padrões usados na Demo: os caminhos apontam para a implementação de referência.
// IDs públicos estáveis também identificam os exemplos nos testes e em TAGS.md.
export const learningExamples = [
  {
    id: 'schema',
    path: 'src/features/Business/schemas/dashboard.ts',
    code: `import { z } from 'zod'

const ProductSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
})

type Product = z.infer<typeof ProductSchema>`,
  },
  {
    id: 'service',
    path: 'src/features/Business/services/demo.ts',
    code: `import { useFetch } from '@/shared/composables/useFetch'
import { DashboardSchema } from '../schemas/dashboard'

export async function fetchDashboard() {
  const { data, error } = await useFetch('/demo/dashboard')
    .get().json<unknown>()
  if (error.value) throw error.value
  return DashboardSchema.parse(data.value)
}`,
  },
  {
    id: 'query',
    path: 'src/features/Business/views/BusinessHomeView.vue',
    code: `import { useQuery } from '@pinia/colada'
import { fetchDashboard } from '../services/demo'

const { data, error, isPending, refetch } = useQuery({
  key: ['demo', 'dashboard'],
  query: fetchDashboard,
})`,
  },
  {
    id: 'mock',
    path: 'src/mocks/demo/handlers.ts',
    code: `import { http, HttpResponse } from 'msw'
import { dashboardData } from './data'

export const demoHandlers = [
  http.get('*/demo/dashboard', () => {
    return HttpResponse.json(dashboardData)
  }),
]`,
  },
  {
    id: 'motion',
    path: 'src/shared/composables/useAppMotion.ts',
    code: `<script setup lang="ts">
import { motion } from 'motion-v'
import { useAppMotion } from '@/shared/composables/useAppMotion'

const { entrance, interaction } = useAppMotion()
</script>

<template>
  <motion.div v-bind="entrance">
    <motion.div v-bind="interaction">Meu card</motion.div>
  </motion.div>
</template>`,
  },
] as const
