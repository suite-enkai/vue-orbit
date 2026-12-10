import { useColorMode } from '@vueuse/core'
import { watch } from 'vue'

export const themeOptions = ['light', 'dark', 'auto'] as const
export type ThemeMode = (typeof themeOptions)[number]

function readLegacyTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem('theme.dark')
    return saved === '1' ? 'dark' : saved === '0' ? 'light' : 'auto'
  } catch {
    return 'auto'
  }
}

export function useTheme() {
  const { store: theme } = useColorMode({
    storageKey: 'theme.mode',
    initialValue: readLegacyTheme(),
    onChanged(value, apply) {
      apply(value)
      document.documentElement.style.colorScheme = value
    },
  })

  watch(
    theme,
    (value) => {
      if (!themeOptions.includes(value)) theme.value = 'auto'
    },
    { immediate: true },
  )

  return { theme }
}
