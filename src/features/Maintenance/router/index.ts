import type { Router, RouteRecordRaw } from 'vue-router'

const route: RouteRecordRaw = {
  path: '/maintenance',
  component: () => import('../MaintenanceFeature.vue'),
  children: [
    {
      path: '',
      name: 'MaintenanceHomeView',
      component: () => import('../views/MaintenanceHomeView.vue'),
      meta: { title: 'nav.maintenance' },
    },
  ],
}

export default (router: Router): void => {
  router.addRoute(route)
}
