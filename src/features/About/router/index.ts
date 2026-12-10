import type { Router } from 'vue-router'
import { installGuards } from './guards'

const featureRoutes = {
  path: '/about',
  name: 'AboutFeature',
  component: () => import('../AboutFeature.vue'),
  children: [
    {
      path: '',
      name: 'AboutHomeView',
      meta: { title: 'nav.about' },
      component: () => import('../views/AboutHomeView.vue'),
    },
  ],
}

export default (router: Router): void => {
  router.addRoute(featureRoutes)

  installGuards(router)
}
