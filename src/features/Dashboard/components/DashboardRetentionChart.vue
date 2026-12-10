<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { retention, retentionMonths } from '../data/fixtures'
defineProps<{ testScope: string }>()
const { t, locale } = useI18n()
const enabled = ref<string[]>(retention.map((item) => item.id))
function toggle(id: string) {
  enabled.value = enabled.value.includes(id)
    ? enabled.value.filter((item) => item !== id)
    : [...enabled.value, id]
}
const month = (value: string) =>
  new Intl.DateTimeFormat(locale.value, { month: 'short', timeZone: 'UTC' }).format(
    new Date(`${value}-01`),
  )
</script>
<template>
  <figure :data-testid="`vue-orbit-crm-retention-${testScope}-chart`" class="space-y-5">
    <div class="flex flex-wrap gap-2">
      <button
        v-for="series in retention"
        :key="series.id"
        :data-testid="`vue-orbit-crm-retention-${testScope}-toggle-${series.id}`"
        :aria-pressed="enabled.includes(series.id)"
        class="flex items-center gap-1.5 rounded-md px-1 py-1 text-[10px] text-muted-foreground hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
        @click="toggle(series.id)"
      >
        <span
          class="size-2 rounded-sm"
          :class="[series.marker, enabled.includes(series.id) ? 'opacity-100' : 'opacity-20']"
        ></span
        >{{ t(`crm.segments.${series.id}`) }}
      </button>
    </div>
    <svg
      v-if="enabled.length"
      viewBox="0 0 600 180"
      preserveAspectRatio="none"
      class="h-44 w-full"
      role="img"
      :aria-label="t('crm.retention.title')"
    >
      <g v-for="(date, index) in retentionMonths" :key="date">
        <template v-for="(series, seriesIndex) in retention" :key="series.id">
          <rect
            v-if="enabled.includes(series.id)"
            :data-testid="`vue-orbit-crm-retention-${testScope}-bar-${date}-${series.id}`"
            :x="index * 100 + 15 + seriesIndex * 20"
            :y="180 - series.values[index]! * 1.65"
            width="12"
            :height="series.values[index]! * 1.65"
            rx="2"
            :class="series.opacity"
          >
            <title>
              {{ t(`crm.segments.${series.id}`) }} · {{ month(date) }}: {{ series.values[index] }}%
            </title>
          </rect>
        </template>
      </g>
    </svg>
    <p
      v-else
      :data-testid="`vue-orbit-crm-retention-${testScope}-empty`"
      role="status"
      class="flex h-44 items-center justify-center text-center text-xs text-muted-foreground"
    >
      {{ t('crm.retention.empty') }}
    </p>
    <div class="grid grid-cols-6 gap-1 text-center text-[10px] text-muted-foreground">
      <span v-for="date in retentionMonths" :key="date">{{ month(date) }}</span>
    </div>
  </figure>
</template>
