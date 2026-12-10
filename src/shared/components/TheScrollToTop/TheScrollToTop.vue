<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useEventListener, useResizeObserver } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArrowUpFromDotIcon } from '@hugeicons/core-free-icons'
import { Button } from '@/shared/ui/button'
import { useAppMotion } from '@/shared/composables/useAppMotion'

const { t } = useI18n()
const { reducedMotion } = useAppMotion()
const progress = ref(0)
const visible = ref(false)

function updateProgress() {
  const distance = Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
  const top = Math.max(0, window.scrollY)
  // Browsers can round the final scroll position to a fractional CSS pixel.
  progress.value = distance === 0 ? 0 : top >= distance - 1 ? 100 : (top / distance) * 100
  visible.value = top > 160 && distance > 0
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: reducedMotion.value ? 'instant' : 'smooth' })
}

useEventListener(window, ['scroll', 'resize'], updateProgress, { passive: true })
useResizeObserver(document.body, updateProgress)
onMounted(updateProgress)
</script>

<template>
  <Transition
    enter-active-class="transition duration-200 motion-reduce:transition-none"
    enter-from-class="translate-y-2 opacity-0"
    enter-to-class="translate-y-0 opacity-100"
    leave-active-class="transition duration-200 motion-reduce:transition-none"
    leave-from-class="translate-y-0 opacity-100"
    leave-to-class="translate-y-2 opacity-0"
  >
    <div
      v-show="visible"
      data-testid="vue-orbit-scroll-top"
      class="fixed right-4 bottom-4 z-30 sm:right-6 sm:bottom-6"
    >
      <Button
        data-testid="vue-orbit-scroll-top-button"
        type="button"
        variant="outline"
        size="icon"
        :aria-label="t('nav.backToTop')"
        :title="t('nav.backToTop')"
        class="relative size-12 rounded-full border-0 bg-background/95 text-primary shadow-lg backdrop-blur-sm hover:bg-muted focus-visible:ring-primary/50"
        @click="scrollToTop"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          class="pointer-events-none absolute inset-0 size-full -rotate-90"
          fill="none"
        >
          <circle cx="24" cy="24" r="21" stroke-width="2" class="stroke-primary/15" />
          <circle
            data-testid="vue-orbit-scroll-top-ring"
            cx="24"
            cy="24"
            r="21"
            pathLength="100"
            stroke-width="2"
            stroke-linecap="round"
            stroke-dasharray="100"
            :stroke-dashoffset="100 - progress"
            class="stroke-primary transition-[stroke-dashoffset] duration-150 ease-linear motion-reduce:transition-none"
          />
        </svg>
        <HugeiconsIcon :icon="ArrowUpFromDotIcon" class="size-5" aria-hidden="true" />
      </Button>
      <span
        data-testid="vue-orbit-scroll-top-progress"
        role="progressbar"
        :aria-label="t('nav.scrollProgress')"
        aria-valuemin="0"
        aria-valuemax="100"
        :aria-valuenow="Math.round(progress)"
        class="sr-only"
      />
    </div>
  </Transition>
</template>
