<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { motion, useInView } from 'motion-v'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { Skeleton } from '@/shared/ui/skeleton'
import { DEMO_FLUID_EASE } from '../composables/useAnimatedNumber'
import {
  DEFAULT_REVEAL_BASE_DELAY,
  useDemoRevealSequence,
} from '../composables/useDemoRevealSequence'

const props = withDefaults(
  defineProps<{
    region: string
    title: string
    kind?: 'metric' | 'chart' | 'table' | 'list'
    order?: number
    delay?: number
  }>(),
  {
    order: 0,
    delay: 0,
  },
)

const target = ref<HTMLElement>()
const { reducedMotion } = useAppMotion()
const sequence = useDemoRevealSequence()
const supported = typeof IntersectionObserver !== 'undefined'
const inView = supported ? useInView(target, { once: true, amount: 0.1 }) : ref(true)
const revealed = ref(!supported || reducedMotion.value)

let scheduled = false
let cancelEnqueue: (() => void) | null = null
let timer: ReturnType<typeof setTimeout> | null = null

function clearPending() {
  cancelEnqueue?.()
  cancelEnqueue = null
  if (timer !== null) {
    clearTimeout(timer)
    timer = null
  }
}

function revealNow() {
  clearPending()
  revealed.value = true
}

watch(
  [inView, reducedMotion],
  ([visible, reduced]) => {
    if (revealed.value) return
    if (reduced) {
      revealNow()
    } else if (visible && !scheduled) {
      scheduled = true
      if (sequence) {
        cancelEnqueue = sequence.enqueue(props.order, revealNow)
      } else {
        timer = setTimeout(revealNow, DEFAULT_REVEAL_BASE_DELAY + props.delay)
      }
    }
  },
  { immediate: true },
)

onBeforeUnmount(clearPending)
</script>

<template>
  <section
    ref="target"
    :data-testid="`vue-orbit-demo-reveal-${region}`"
    :aria-label="title"
    :aria-busy="!revealed"
    :tabindex="revealed ? -1 : 0"
    class="relative min-w-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
    @focus="revealNow"
  >
    <!-- Conteúdo montado reserva a altura real e preserva filtros e estado local. -->
    <motion.div
      :data-testid="`vue-orbit-demo-reveal-${region}-content`"
      :initial="false"
      :animate="{
        opacity: revealed ? 1 : 0,
        y: revealed ? 0 : 16,
        scale: revealed ? 1 : 0.975,
      }"
      :transition="{
        duration: reducedMotion ? 0 : 0.48,
        ease: DEMO_FLUID_EASE,
      }"
      :inert="revealed ? undefined : true"
      :aria-hidden="!revealed"
      class="h-full"
    >
      <slot :revealed="revealed" />
    </motion.div>
    <motion.div
      :data-testid="`vue-orbit-demo-reveal-${region}-skeleton`"
      aria-hidden="true"
      :initial="false"
      :animate="{
        opacity: revealed ? 0 : 1,
        scale: revealed ? 0.99 : 1,
      }"
      :transition="{
        duration: reducedMotion ? 0 : 0.24,
        ease: DEMO_FLUID_EASE,
      }"
      class="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl border bg-card p-6"
    >
      <div class="flex h-full flex-col gap-4">
        <Skeleton class="h-4 w-2/5 shrink-0" />
        <template v-if="kind === 'metric'"
          ><Skeleton class="h-9 w-20 shrink-0" /><Skeleton class="h-3 w-4/5 shrink-0"
        /></template>
        <div v-else-if="kind === 'chart'" class="flex min-h-16 flex-1 items-end gap-4">
          <Skeleton class="h-2/5 flex-1" /><Skeleton class="h-3/5 flex-1" /><Skeleton
            class="h-1/2 flex-1"
          /><Skeleton class="h-4/5 flex-1" /><Skeleton class="h-full flex-1" />
        </div>
        <template v-else-if="kind === 'table'">
          <Skeleton class="h-9 w-2/5 shrink-0" />
          <div
            v-for="row in ['primary', 'secondary', 'tertiary', 'additional', 'final']"
            :key="row"
            class="flex min-h-12 flex-1 items-center gap-4 border-t pt-3"
          >
            <Skeleton class="size-9 shrink-0 rounded-full" />
            <div class="flex-1 space-y-3">
              <Skeleton class="h-3 w-2/5" /><Skeleton class="h-3 w-3/5" />
            </div>
            <Skeleton class="h-5 w-16" />
          </div>
        </template>
        <template v-else
          ><Skeleton class="h-3 w-4/5 shrink-0" /><Skeleton class="min-h-12 flex-1" /><Skeleton
            class="min-h-12 flex-1"
        /></template>
      </div>
    </motion.div>
  </section>
</template>
