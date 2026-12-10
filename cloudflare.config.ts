import { defineConfig } from 'cf/config'

export default defineConfig({
  accountId: '07ac37291bdf3dcc67ac4bb02f8e0f3d',
  worker: {
    name: 'vue-orbit',
    compatibilityDate: '2026-12-09',
    domains: ['vue-orbit.enkai.cc'],
    workersDev: false,
    previewUrls: false,
    // Vue Router uses hash URLs; missing files and unknown APIs must return 404.
    assets: { notFoundHandling: 'none' },
    observability: {
      enabled: true,
      traces: { enabled: true },
    },
  },
})
