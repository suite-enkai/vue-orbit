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
    class="grid min-w-0 grid-cols-3 items-center gap-1 rounded-2xl sm:inline-flex"
    :class="embedded ? 'p-0' : 'border bg-background p-1 shadow-sm'"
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
        :variant="isExactActive ? 'secondary' : 'ghost'"
        class="w-full sm:w-auto"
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
            class="pointer-events-none absolute inset-0 -z-10 rounded-2xl bg-secondary"
          />
          <HugeiconsIcon :icon="item.icon" class="hidden size-4 sm:block" aria-hidden="true" />
          {{ t(`nav.${item.id}`) }}
        </a>
      </Button>
    </RouterLink>
  </nav>
</template>
