/**
 * Plugin de inicialização: instala i18n, registra as rotas das features e instala
 * o roteador. As rotas precisam existir antes da navegação inicial.
 * Não expõe variáveis em window; compartilhe estado por composables ou Pinia.
 */
import type { App } from 'vue'

import '../assets/style.css'

import router from './router'
import i18n from './plugins/i18n'

import registerFeatures from './helpers/registerFeatures'
import features from '@/features/index'

export default {
  install: (app: App) => {
    app.use(i18n)

    registerFeatures(features)

    app.use(router)
  },
}
