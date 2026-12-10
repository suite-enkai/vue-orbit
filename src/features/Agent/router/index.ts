import type { Router, RouteRecordRaw } from 'vue-router'

const route: RouteRecordRaw = {
  path: '/agent',
  component: () => import('../AgentFeature.vue'),
  children: [
    {
      path: '',
      name: 'AgentHomeView',
      component: () => import('../views/AgentHomeView.vue'),
      meta: { title: 'nav.agent' },
    },
  ],
}

export default (router: Router): void => {
  router.addRoute(route)
}
