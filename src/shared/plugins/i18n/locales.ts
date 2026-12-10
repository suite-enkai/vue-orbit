export const locales = [
  {
    value: 'pt-BR',
    short: 'PT',
    label: 'preferences.languages.portuguese',
    detail: 'preferences.languages.brazil',
  },
  {
    value: 'en',
    short: 'EN',
    label: 'preferences.languages.english',
    detail: 'preferences.languages.international',
  },
  {
    value: 'es',
    short: 'ES',
    label: 'preferences.languages.spanish',
    detail: 'preferences.languages.international',
  },
] as const

export type AppLocale = (typeof locales)[number]['value']
export const LOCALE_STORAGE_KEY = 'app.locale'

export function isAppLocale(value: unknown): value is AppLocale {
  return locales.some((option) => option.value === value)
}

export function readLocale(): AppLocale {
  try {
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY)
    return isAppLocale(saved) ? saved : 'pt-BR'
  } catch {
    return 'pt-BR'
  }
}
