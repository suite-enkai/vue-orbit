import { delay, http, HttpResponse } from 'msw'
import { dashboardData } from './data'

// Apenas na API fictícia de desenvolvimento: permite observar os skeletons.
export const DEMO_RESPONSE_DELAY_MS = 1200

export const demoHandlers = [
  http.get('*/demo/dashboard', async () => {
    await delay(DEMO_RESPONSE_DELAY_MS)
    return HttpResponse.json(dashboardData)
  }),
]
