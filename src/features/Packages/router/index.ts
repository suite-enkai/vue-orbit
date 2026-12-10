import type { Router } from 'vue-router'
export default (router: Router): void => {
  router.addRoute({
    path: '/packages',
    name: 'PackagesHomeView',
    meta: { title: 'nav.packages' },
    component: () => import('../views/PackagesHomeView.vue'),
  })
}
