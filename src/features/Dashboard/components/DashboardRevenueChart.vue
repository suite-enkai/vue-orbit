<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { RevenueSeries } from '../data/fixtures'
const props = defineProps<{ testScope: string; points: RevenueSeries; showTarget: boolean }>()
const { t, locale } = useI18n()
const selectedId = ref(props.points[0].id)
const active = computed(
  () => props.points.find((point) => point.id === selectedId.value) ?? props.points[0],
)
const ceiling = computed(() =>
  Math.max(10000, Math.ceil(Math.max(...props.points.map((point) => point.value)) / 10000) * 10000),
)
const x = (index: number) => (index / Math.max(props.points.length - 1, 1)) * 700
const y = (value: number) => 190 - (value / ceiling.value) * 180
const line = computed(() =>
  props.points
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${x(index)},${y(point.value)}`)
    .join(' '),
)
const markers = computed(() =>
  props.points.filter(
    (_, index) =>
      index % Math.ceil(props.points.length / 7) === 0 || index === props.points.length - 1,
  ),
)
const activeX = computed(() => x(props.points.findIndex((point) => point.id === active.value.id)))
const date = (id: string) =>
  new Intl.DateTimeFormat(locale.value, { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(
    new Date(id),
  )
const money = (value: number) =>
  new Intl.NumberFormat(locale.value, {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value)
const compact = (value: number) =>
  new Intl.NumberFormat(locale.value, { notation: 'compact', maximumFractionDigits: 1 }).format(
    value,
  )
</script>
<template>
  <figure :data-testid="`vue-orbit-crm-revenue-${testScope}-chart`" class="space-y-4">
    <div class="grid grid-cols-[2rem_minmax(0,1fr)] gap-2">
      <div
        class="flex h-52 flex-col justify-between text-right text-[10px] tabular-nums text-muted-foreground"
      >
        <span v-for="tick in [4, 3, 2, 1, 0]" :key="tick">{{ compact((ceiling * tick) / 4) }}</span>
      </div>
      <div :data-testid="`vue-orbit-crm-revenue-${testScope}-plot`" class="relative min-w-0">
        <svg
          viewBox="0 0 700 200"
          preserveAspectRatio="none"
          class="h-52 w-full overflow-visible"
          role="img"
          :aria-label="t('crm.revenue.title')"
        >
          <defs>
            <linearGradient :id="`crm-revenue-${testScope}-fill`" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--primary)" stop-opacity="0.25" />
              <stop offset="100%" stop-color="var(--primary)" stop-opacity="0" />
            </linearGradient>
          </defs>
          <line
            v-for="tick in [0, 1, 2, 3, 4]"
            :key="tick"
            x1="0"
            x2="700"
            :y1="10 + tick * 45"
            :y2="10 + tick * 45"
            class="stroke-border"
            stroke-dasharray="3 5"
          />
          <path :d="`${line} L700,200 L0,200 Z`" :fill="`url(#crm-revenue-${testScope}-fill)`" />
          <path
            :d="line"
            fill="none"
            class="stroke-primary"
            stroke-width="2"
            vector-effect="non-scaling-stroke"
          />
          <line
            v-if="showTarget"
            :data-testid="`vue-orbit-crm-revenue-${testScope}-target`"
            x1="0"
            x2="700"
            y1="55"
            y2="55"
            class="stroke-muted-foreground"
            stroke-dasharray="6 4"
          >
            <title>{{ t('crm.target') }}</title>
          </line>
          <line :x1="activeX" :x2="activeX" y1="10" y2="200" class="stroke-muted-foreground/50" />
          <circle
            :data-testid="`vue-orbit-crm-revenue-${testScope}-point`"
            :cx="activeX"
            :cy="y(active.value)"
            r="4"
            class="fill-background stroke-primary"
            stroke-width="2"
            vector-effect="non-scaling-stroke"
          />
        </svg>
        <div
          :data-testid="`vue-orbit-crm-revenue-${testScope}-value`"
          role="status"
          class="pointer-events-none absolute top-[clamp(0.25rem,calc(var(--tooltip-y)_-_4rem),calc(100%_-_3.5rem))] left-[clamp(0.25rem,calc(var(--tooltip-x)_+_0.75rem),calc(100%_-_7.25rem))] w-28 max-w-[calc(100%-0.5rem)] rounded-xl border bg-popover/95 px-3 py-2 text-xs shadow-sm"
          :style="{
            '--tooltip-x': `${(activeX / 700) * 100}%`,
            '--tooltip-y': `${(y(active.value) / 200) * 100}%`,
          }"
        >
          <p class="text-[10px] text-muted-foreground">{{ date(active.id) }}</p>
          <p class="mt-1 font-semibold tabular-nums">{{ money(active.value) }}</p>
        </div>
      </div>
    </div>
    <div class="flex flex-wrap justify-between gap-1 pl-10">
      <button
        v-for="point in markers"
        :key="point.id"
        :data-testid="`vue-orbit-crm-revenue-${testScope}-date-${point.id}`"
        :aria-pressed="active.id === point.id"
        class="rounded-full px-2 py-1 text-[10px] transition-colors focus-visible:outline-2 focus-visible:outline-ring"
        :class="
          active.id === point.id
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:bg-muted'
        "
        @click="selectedId = point.id"
      >
        {{ date(point.id) }}
      </button>
    </div>
    <figcaption class="sr-only">
      <span v-for="point in points" :key="point.id"
        >{{ date(point.id) }}: {{ money(point.value) }}.
      </span>
    </figcaption>
  </figure>
</template>
