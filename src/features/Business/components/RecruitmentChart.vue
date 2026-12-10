<script setup lang="ts">
import { computed } from 'vue'
import { motion } from 'motion-v'
import { testKey } from '@/shared/helpers/testKey'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { useI18n } from 'vue-i18n'
import { DEMO_FLUID_EASE } from '../composables/useAnimatedNumber'
import { formatMonth } from '../composables/formatters'
import type { MonthlySummary } from '../schemas/dashboard'

const props = withDefaults(
  defineProps<{ testScope: string; months: MonthlySummary[]; revealed?: boolean }>(),
  { revealed: true },
)
const { t, locale } = useI18n()
const { reducedMotion } = useAppMotion()
const active = computed(() => props.revealed || reducedMotion.value)
const ceiling = computed(() =>
  Math.max(
    4,
    Math.ceil(Math.max(...props.months.flatMap((item) => [item.hires, item.target]), 1) / 4) * 4,
  ),
)
const width = computed(() => 520 / Math.max(props.months.length, 1))
const height = (value: number) => (value / ceiling.value) * 160
</script>

<template>
  <figure :data-testid="`vue-orbit-recruitment-${testScope}-chart`" class="space-y-4">
    <svg
      :data-testid="`vue-orbit-recruitment-${testScope}-image`"
      viewBox="0 0 600 230"
      class="w-full"
      role="img"
      :aria-label="t('dashboard.chart.title')"
    >
      <g v-for="tick in [0, 1, 2, 3, 4]" :key="tick">
        <line
          x1="45"
          x2="580"
          :y1="190 - tick * 40"
          :y2="190 - tick * 40"
          class="stroke-border"
          stroke-dasharray="3 5"
        />
        <text
          :data-testid="`vue-orbit-recruitment-${testScope}-axis-${tick}`"
          x="30"
          :y="194 - tick * 40"
          text-anchor="end"
          class="fill-muted-foreground text-[18px] sm:text-[11px]"
        >
          {{ Math.round((ceiling * tick) / 4) }}
        </text>
      </g>
      <g v-for="(month, index) in months" :key="month.month">
        <motion.rect
          :x="55 + index * width + width * 0.18"
          :width="width * 0.24"
          rx="4"
          class="fill-muted-foreground/20"
          :initial="false"
          :animate="{
            y: active ? 190 - height(month.target) : 190,
            height: active ? height(month.target) : 0,
            opacity: active ? 1 : 0,
          }"
          :transition="{
            duration: reducedMotion ? 0 : 0.56,
            delay: reducedMotion || !active ? 0 : 0.05 + index * 0.055,
            ease: DEMO_FLUID_EASE,
          }"
        />
        <motion.rect
          :x="55 + index * width + width * 0.47"
          :width="width * 0.24"
          rx="4"
          class="fill-primary transition-opacity duration-200 hover:opacity-85"
          :initial="false"
          :animate="{
            y: active ? 190 - height(month.hires) : 190,
            height: active ? height(month.hires) : 0,
            opacity: active ? 1 : 0,
          }"
          :transition="{
            duration: reducedMotion ? 0 : 0.62,
            delay: reducedMotion || !active ? 0 : 0.1 + index * 0.055,
            ease: DEMO_FLUID_EASE,
          }"
        >
          <title>
            {{
              t('dashboard.chart.point', {
                month: formatMonth(month.month, locale),
                hires: month.hires,
                target: month.target,
              })
            }}
          </title>
        </motion.rect>
        <motion.text
          :x="55 + index * width + width * 0.45"
          y="216"
          text-anchor="middle"
          class="fill-muted-foreground text-[20px] sm:text-[12px]"
          :initial="false"
          :animate="{ opacity: active ? 1 : 0 }"
          :transition="{
            duration: reducedMotion ? 0 : 0.34,
            delay: reducedMotion || !active ? 0 : 0.08 + index * 0.045,
            ease: DEMO_FLUID_EASE,
          }"
        >
          {{ formatMonth(month.month, locale) }}
        </motion.text>
      </g>
    </svg>
    <figcaption
      class="flex flex-wrap items-center justify-center gap-5 text-xs text-muted-foreground"
    >
      <span class="flex items-center gap-2"
        ><span class="size-2 rounded-full bg-primary" />{{ t('dashboard.chart.hires') }}</span
      >
      <span class="flex items-center gap-2"
        ><span class="size-2 rounded-full bg-muted-foreground/30" />{{
          t('dashboard.chart.target')
        }}</span
      >
    </figcaption>
    <ul class="sr-only">
      <li
        :data-testid="`vue-orbit-recruitment-${testScope}-month-${testKey(month.month)}`"
        v-for="month in months"
        :key="month.month"
      >
        {{
          t('dashboard.chart.point', {
            month: formatMonth(month.month, locale),
            hires: month.hires,
            target: month.target,
          })
        }}
      </li>
    </ul>
  </figure>
</template>
