import { createApp } from 'vue'
import { PiniaColada } from '@pinia/colada'
import { createPinia } from 'pinia'

import App from './shared/App.vue'
import globals from './shared/globals'
import env from './shared/env'

async function enableMocking() {
  if (!import.meta.env.DEV) return

  if (!env?.ENABLE_MSW || env?.ENABLE_MSW === 'false') return

  const { worker } = await import('./mocks/browser')

  await worker.start({
    onUnhandledFrame: 'bypass', // ou 'warn' p/ debugar
  })
}

void (async () => {
  await enableMocking()

  const app = createApp(App)
  const pinia = createPinia()
  app.use(pinia)
  app.use(PiniaColada)
  app.use(globals)
  app.mount('#app')
})()
