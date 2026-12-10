import type { Router } from 'vue-router'

export function installGuards(router: Router) {
  router.beforeEach(async (to) => {
    switch (to.name) {
    }

    return true
  })
}
