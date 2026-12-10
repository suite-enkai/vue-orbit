<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { HugeiconsIcon } from '@hugeicons/vue'
import {
  ArrowDown01Icon,
  ComputerIcon,
  LanguageCircleIcon,
  Moon02Icon,
  Sun03Icon,
} from '@hugeicons/core-free-icons'
import { Button } from '@/shared/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { locales } from '@/shared/plugins/i18n/locales'
import { useTheme } from '@/shared/composables/useTheme'

defineProps<{ testScope: string; embedded?: boolean }>()

const { t, locale } = useI18n({ useScope: 'global' })
const { theme } = useTheme()
const currentLanguage = computed(
  () => locales.find((option) => option.value === locale.value) ?? locales[0],
)
const themes = [
  { value: 'light', icon: Sun03Icon },
  { value: 'dark', icon: Moon02Icon },
  { value: 'auto', icon: ComputerIcon },
] as const
const themeIcons = {
  light: Sun03Icon,
  dark: Moon02Icon,
  auto: ComputerIcon,
} as const
const themeIcon = computed(() => themeIcons[theme.value])
</script>

<template>
  <div
    :data-testid="`vue-orbit-preferences-${testScope}-root`"
    class="flex items-center gap-1"
    :class="embedded ? 'rounded-full border-none' : 'rounded-2xl border bg-background/70 p-1'"
  >
    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button
          variant="ghost"
          size="sm"
          class="gap-2 rounded-full px-2.5"
          :data-testid="`vue-orbit-preferences-${testScope}-language-trigger`"
          :aria-label="t('preferences.languageTrigger', { language: t(currentLanguage.label) })"
        >
          <HugeiconsIcon :icon="LanguageCircleIcon" class="size-4" aria-hidden="true" />
          <span class="text-xs font-medium tracking-wide">{{ currentLanguage.short }}</span>
          <HugeiconsIcon
            :icon="ArrowDown01Icon"
            class="size-3 text-muted-foreground"
            aria-hidden="true"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        class="w-64 p-1.5"
        :side-offset="8"
        :data-testid="`vue-orbit-preferences-${testScope}-language-menu`"
        :aria-label="t('global.idiomaMenu')"
      >
        <DropdownMenuLabel class="px-2.5 py-2">
          <span class="block text-sm font-semibold text-foreground">{{
            t('preferences.languageTitle')
          }}</span>
          <span class="mt-1 block font-normal text-muted-foreground">{{
            t('preferences.languageDescription')
          }}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup v-model="locale" :aria-label="t('preferences.languageTitle')">
          <DropdownMenuRadioItem
            v-for="option in locales"
            :key="option.value"
            :value="option.value"
            class="gap-3 py-2.5"
            :data-testid="`vue-orbit-preferences-${testScope}-language-${option.value.toLowerCase()}`"
            :aria-label="t(option.label)"
          >
            <span
              class="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-[10px] font-semibold text-muted-foreground"
              aria-hidden="true"
              >{{ option.short }}</span
            >
            <span>
              <span class="block font-medium">{{ t(option.label) }}</span>
              <span class="block text-xs text-muted-foreground">{{ t(option.detail) }}</span>
            </span>
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>

    <span class="h-5 w-px bg-border" aria-hidden="true" />

    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button
          variant="ghost"
          size="sm"
          class="gap-2 rounded-full px-2.5"
          :data-testid="`vue-orbit-preferences-${testScope}-theme-trigger`"
          :aria-label="
            t('preferences.themeTrigger', { theme: t(`preferences.themes.${theme}.label`) })
          "
        >
          <HugeiconsIcon :icon="themeIcon" class="size-4" aria-hidden="true" />
          <span class="hidden text-xs sm:inline">{{ t(`preferences.themes.${theme}.label`) }}</span>
          <HugeiconsIcon
            :icon="ArrowDown01Icon"
            class="size-3 text-muted-foreground"
            aria-hidden="true"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        class="w-64 p-1.5"
        :side-offset="8"
        :data-testid="`vue-orbit-preferences-${testScope}-theme-menu`"
        :aria-label="t('preferences.themeTitle')"
      >
        <DropdownMenuLabel class="px-2.5 py-2">
          <span class="block text-sm font-semibold text-foreground">{{
            t('preferences.themeTitle')
          }}</span>
          <span class="mt-1 block font-normal text-muted-foreground">{{
            t('preferences.themeDescription')
          }}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup v-model="theme" :aria-label="t('preferences.themeTitle')">
          <DropdownMenuRadioItem
            v-for="option in themes"
            :key="option.value"
            :value="option.value"
            class="gap-3 py-2.5"
            :data-testid="`vue-orbit-preferences-${testScope}-theme-${option.value}`"
            :aria-label="t(`preferences.themes.${option.value}.label`)"
          >
            <span
              class="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background text-muted-foreground"
            >
              <HugeiconsIcon :icon="option.icon" class="size-4" aria-hidden="true" />
            </span>
            <span>
              <span class="block font-medium">{{
                t(`preferences.themes.${option.value}.label`)
              }}</span>
              <span class="block text-xs text-muted-foreground">{{
                t(`preferences.themes.${option.value}.description`)
              }}</span>
            </span>
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
</template>
