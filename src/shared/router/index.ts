import { createRouter, createWebHashHistory } from 'vue-router'

import env from '../env'

const router = createRouter({
  history: createWebHashHistory(env?.BASE_URL),
  async scrollBehavior(_to, _from, savedPosition) {
    // Aguarda a troca da tela antes de restaurar uma posição que depende da altura dela.
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    return savedPosition ?? { left: 0, top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'Home',
      component: () => import('../views/HomeView.vue'),
      meta: { title: 'nav.home' },
    },
  ],
})

export default router
