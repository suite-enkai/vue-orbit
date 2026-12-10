import * as z from 'zod/v4'

const baseSchema = z.object({
  DEV: z.boolean().default(false),
  VITE_BASE_URL: z.string().default('/'),
  VITE_API_URL: z.string(),
})

const devSchema = baseSchema.extend({
  VITE_MOCKS: z.string().default('false'),
})

export function parseEnv(env: Record<string, unknown>) {
  const schema = env.DEV ? devSchema : baseSchema
  const result = schema.safeParse(env)

  if (!result.success) {
    console.error('❌ Erro de validação das variáveis de ambiente:', result.error.message)
    throw new Error('Variáveis de ambiente inválidas')
  }

  return result.data
}

const envVars = parseEnv(import.meta.env)

export default {
  DEV: envVars.DEV,
  BASE_URL: envVars.VITE_BASE_URL,
  API_URL: envVars.VITE_API_URL,
  ...('VITE_MOCKS' in envVars ? { ENABLE_MSW: envVars.VITE_MOCKS } : {}),
}
