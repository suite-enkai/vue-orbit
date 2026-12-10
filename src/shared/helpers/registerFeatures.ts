import type { Router } from 'vue-router'
import type Features from '@/features'
import router from '../router'

type Feature = {
  router?: (router: Router) => void
}

const registerFeature = (_name: string, feature: Feature): void => {
  if (feature.router) {
    feature.router(router)
  }
}

export default (features: typeof Features) => {
  Object.keys(features).forEach((featureKey: string) => {
    const feature = features[featureKey as keyof typeof Features]
    registerFeature(featureKey, feature)
  })
}
