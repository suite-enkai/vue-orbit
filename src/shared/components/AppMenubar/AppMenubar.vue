<script setup lang="ts">
import { motion } from 'motion-v'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { HugeiconsIcon } from '@hugeicons/vue'
import {
  Compass01Icon,
  CubeIcon,
  PackageIcon,
  InformationCircleIcon,
  Settings02Icon,
  AiChat02Icon,
} from '@hugeicons/core-free-icons'

const { reducedMotion } = useAppMotion()
const items = [
  { id: 'home', to: '/', icon: Compass01Icon },
  { id: 'about', to: '/about', icon: InformationCircleIcon },
  { id: 'maintenance', to: '/maintenance', icon: Settings02Icon },
  { id: 'demo', to: '/demo', icon: CubeIcon },
  { id: 'packages', to: '/packages', icon: PackageIcon },
  { id: 'agent', to: '/agent', icon: AiChat02Icon },
] as const
const { t } = useI18n()
defineProps<{ embedded?: boolean }>()

// Navegação global única. Links preservam Tab, Enter, URL e aria-current nativos.
// O estado da rota vem do RouterLink, sem uma seleção local paralela.
const itemClass =
  'group relative isolate inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full px-2 text-xs font-medium whitespace-nowrap text-zinc-600 transition-[background-color,color,box-shadow] duration-200 hover:bg-white/70 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:h-12 sm:flex-none sm:px-4 sm:text-sm dark:text-zinc-400 dark:hover:bg-white/5 dark:hover:text-zinc-100 [&.router-link-active]:text-zinc-950 dark:[&.router-link-active]:text-zinc-50 motion-reduce:transition-none'
const iconClass =
  'hidden size-5 shrink-0 text-zinc-400 transition-colors group-hover:text-zinc-600 group-[.router-link-active]:text-primary sm:block dark:text-zinc-500 dark:group-hover:text-zinc-300 dark:group-[.router-link-active]:text-primary'
</script>

<template>
  <nav
    data-testid="vue-orbit-navigation-menubar"
    :aria-label="t('nav.primary')"
    class="grid min-w-0 grid-cols-3 items-center gap-1 rounded-full sm:inline-flex"
    :class="
      embedded
        ? 'p-0'
        : 'border border-zinc-200/80 bg-zinc-100 p-1.5 shadow-[0_6px_18px_#00000008,inset_0_1px_0_#ffffff] dark:border-white/10 dark:bg-[#111113] dark:shadow-[0_8px_24px_#00000040,inset_0_1px_0_#ffffff08]'
    "
  >
    <RouterLink
      v-for="item in items"
      :key="item.id"
      v-slot="{ isExactActive }"
      :data-testid="`vue-orbit-navigation-${item.id}`"
      :to="item.to"
      :class="itemClass"
    >
      <motion.span
        v-if="isExactActive"
        :data-testid="`vue-orbit-navigation-indicator-${item.id}`"
        :layout-id="reducedMotion ? undefined : 'main-navigation-active'"
        :initial="false"
        :transition="
          reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 35 }
        "
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 -z-10 rounded-full bg-white shadow-[0_2px_6px_#0000000d,inset_0_1px_0_#ffffff] dark:bg-[#303033] dark:shadow-[0_3px_8px_#00000040,inset_0_1px_0_#ffffff14]"
      />
      <HugeiconsIcon :icon="item.icon" :class="iconClass" aria-hidden="true" />
      {{ t(`nav.${item.id}`) }}
    </RouterLink>
  </nav>
</template>
