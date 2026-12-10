import { createFetch } from '@vueuse/core'
import env from '../env'

export const useFetch = createFetch({
  baseUrl: env.API_URL,
  fetchOptions: {
    headers: { Accept: 'application/json' },
  },
  options: {
    onFetchError(ctx) {
      const message = ctx.data?.message
      ctx.error = new Error(
        typeof message === 'string' && message.trim()
          ? message
          : ctx.response?.statusText ||
              ctx.error?.message ||
              'Não foi possível concluir a requisição',
      )
      return ctx
    },
  },
})
