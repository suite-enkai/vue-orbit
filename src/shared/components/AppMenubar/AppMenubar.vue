<script setup lang="ts">
import { Button } from '@/shared/ui/button'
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
</script>

<template>
  <nav
    data-testid="vue-orbit-navigation-menubar"
    :aria-label="t('nav.primary')"
    class="grid min-w-0 grid-cols-3 items-center gap-1 sm:inline-flex"
    :class="embedded ? 'p-0' : 'rounded-2xl border bg-background p-1 shadow-sm'"
  >
    <RouterLink
      v-for="item in items"
      :key="item.id"
      custom
      v-slot="{ href, navigate, isExactActive }"
      :to="item.to"
    >
      <Button
        as-child
        size="sm"
        variant="ghost"
        class="group h-11 w-full gap-2 rounded-full px-2 text-xs hover:bg-white/70 sm:h-12 sm:w-auto sm:px-4 sm:text-sm dark:hover:bg-white/5 motion-reduce:transition-none"
        :class="
          isExactActive ? 'text-zinc-950 dark:text-zinc-50' : 'text-zinc-600 dark:text-zinc-400'
        "
      >
        <a
          :href="href"
          :aria-current="isExactActive ? 'page' : undefined"
          :data-testid="`vue-orbit-navigation-${item.id}`"
          class="relative isolate"
          @click="navigate"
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
          <HugeiconsIcon
            :icon="item.icon"
            class="hidden size-5 sm:block"
            :class="
              isExactActive
                ? 'text-primary'
                : 'text-zinc-400 group-hover:text-zinc-600 dark:text-zinc-500 dark:group-hover:text-zinc-300'
            "
            aria-hidden="true"
          />
          {{ t(`nav.${item.id}`) }}
        </a>
      </Button>
    </RouterLink>
  </nav>
</template>
