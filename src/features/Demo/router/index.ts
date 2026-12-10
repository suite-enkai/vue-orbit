import type { Router, RouteRecordRaw } from 'vue-router'

const route: RouteRecordRaw = {
  path: '/demo',
  component: () => import('../DemoFeature.vue'),
  children: [
    {
      path: '',
      name: 'DemoHomeView',
      component: () => import('../views/DemoHomeView.vue'),
      meta: { title: 'nav.demo' },
    },
  ],
}

export default (router: Router): void => {
  router.addRoute(route)
}
