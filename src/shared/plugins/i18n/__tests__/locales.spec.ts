import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { isAppLocale, LOCALE_STORAGE_KEY, readLocale } from '../locales'

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('preferência de idioma', () => {
  it('usa português quando não há uma escolha válida ou o storage falha', () => {
    expect(readLocale()).toBe('pt-BR')
    localStorage.setItem(LOCALE_STORAGE_KEY, 'invalid')
    expect(readLocale()).toBe('pt-BR')
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    expect(readLocale()).toBe('pt-BR')
  })

  it.each(['pt-BR', 'en', 'es'])('restaura %s', (locale) => {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale)
    expect(readLocale()).toBe(locale)
    expect(isAppLocale(locale)).toBe(true)
  })
})
