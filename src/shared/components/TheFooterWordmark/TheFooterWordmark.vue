<script setup lang="ts">
import { computed, ref } from 'vue'
import sunset from '@/assets/wordmark-sunset.svg'
import { useEventListener, useResizeObserver } from '@vueuse/core'

const fill = ref(0)
const transformation = computed(() => Math.max(0, (fill.value - 50) / 50))
// The completed mark needs its natural glyph overshoot and neon stroke above the line box.
const fillMask = computed(() =>
  fill.value === 100 ? 'none' : 'inset(calc(82.5% - var(--wordmark-fill) * 0.825) 0 0 0)',
)
let previousTouch: number | undefined

function isAtBottom() {
  const distance = document.documentElement.scrollHeight - window.innerHeight
  return distance > 0 && Math.ceil(Math.max(0, window.scrollY)) >= distance - 1
}
function charge(delta: number) {
  if (delta < 0) {
    fill.value = 0
    return
  }
  if (isAtBottom()) fill.value = Math.min(100, fill.value + delta / 12)
}
function onWheel(event: WheelEvent) {
  if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
  const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1
  charge(event.deltaY * scale)
}
function onPageScroll() {
  if (!isAtBottom()) fill.value = 0
}
function onTouchStart(event: TouchEvent) {
  previousTouch = event.touches[0]?.clientY
}
function onTouchMove(event: TouchEvent) {
  const next = event.touches[0]?.clientY
  if (previousTouch !== undefined && next !== undefined) charge((previousTouch - next) * 3)
  previousTouch = next
}
function endTouch() {
  previousTouch = undefined
}
function reset() {
  fill.value = 0
  endTouch()
}

useEventListener(window, 'wheel', onWheel, { passive: true })
useEventListener(window, ['scroll', 'resize'], onPageScroll, { passive: true })
useEventListener(window, 'touchstart', onTouchStart, { passive: true })
useEventListener(window, 'touchmove', onTouchMove, { passive: true })
useEventListener(window, ['touchend', 'touchcancel'], endTouch, { passive: true })
useResizeObserver(document.body, onPageScroll)
useEventListener(window, ['hashchange', 'popstate'], reset)
</script>

<template>
  <div
    data-testid="vue-orbit-footer-wordmark"
    :data-fill="Math.round(fill)"
    :data-transformation="Math.round(transformation * 100)"
    aria-hidden="true"
    class="pointer-events-none mt-3 flex h-[clamp(5rem,14vw,11rem)] items-end select-none overflow-hidden text-center"
  >
    <p
      class="relative w-full translate-y-[0.14em] whitespace-nowrap text-[clamp(4.5rem,18vw,15rem)] font-semibold leading-[0.8] tracking-[-0.075em]"
    >
      <span class="text-zinc-950/[0.035] dark:text-white/[0.035]">Vue Orbit</span>
      <span
        data-testid="vue-orbit-footer-wordmark-fill"
        :style="{ '--wordmark-fill': `${fill}%`, '--wordmark-mask': fillMask }"
        class="absolute inset-0 bg-linear-to-t from-[#ffb56b] via-[#ff69b4] to-[#8b5cf6] bg-clip-text text-transparent transition-[clip-path,filter] duration-300 ease-out [clip-path:var(--wordmark-mask)] motion-reduce:transition-none"
        :class="{ 'drop-shadow-[0_0_12px_#ff69b459]': fill === 100 }"
        >Vue Orbit</span
      >
      <span
        data-testid="vue-orbit-footer-wordmark-sunset"
        :style="{
          '--wordmark-fill': `${fill}%`,
          '--wordmark-mask': fillMask,
          '--sunset-opacity': transformation,
          '--sunset-art': `url(${sunset})`,
        }"
        class="absolute inset-0 transition-[opacity,clip-path] duration-300 ease-out [clip-path:var(--wordmark-mask)] [opacity:var(--sunset-opacity)] motion-reduce:transition-none"
      >
        <span
          class="absolute inset-x-0 -top-[0.08em] bottom-0 pt-[0.08em] text-transparent [-webkit-text-stroke:0.045em_#26002f]"
          >Vue Orbit</span
        >
        <span
          class="absolute inset-x-0 -top-[0.08em] bottom-0 bg-cover pt-[0.08em] bg-center bg-clip-text text-transparent [background-image:var(--sunset-art)] [-webkit-text-stroke:0.018em_#ff29bd] [paint-order:stroke_fill] drop-shadow-[0_0_0.025em_#ff31ba80]"
          >Vue Orbit</span
        >
        <span
          class="absolute inset-x-0 -top-[0.08em] bottom-0 pt-[0.08em] text-transparent [-webkit-text-stroke:0.018em_#ffce27] [mask-image:linear-gradient(to_bottom,black_15%,transparent_85%)]"
          >Vue Orbit</span
        >
      </span>
    </p>
  </div>
</template>
