import { createI18n } from 'vue-i18n'
import { watch } from 'vue'
import { isAppLocale, LOCALE_STORAGE_KEY, readLocale } from './locales'

import ptBR from './pt-BR.json'
import en from './en-US.json'
import es from './es-ES.json'

const i18n = createI18n({
  legacy: false,
  locale: readLocale(),
  messages: {
    'pt-BR': ptBR,
    en,
    es,
  },
})

// Sincroniza a interface, a preferência salva e o idioma do documento.
watch(
  i18n.global.locale,
  (value) => {
    if (!isAppLocale(value)) return
    document.documentElement.lang = value
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, value)
    } catch {
      // A troca continua funcionando quando o navegador bloqueia o armazenamento.
    }
  },
  { immediate: true },
)

export default i18n
