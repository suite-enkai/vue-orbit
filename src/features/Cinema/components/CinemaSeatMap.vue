<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArmchairIcon } from '@hugeicons/core-free-icons'
import { rows, occupiedSeats } from '../data/catalog'

defineProps<{ selected: string[] }>()
const emit = defineEmits<{ toggle: [seat: string] }>()
const { t } = useI18n()
</script>

<template>
  <div data-testid="vue-orbit-cinema-seats" class="space-y-5">
    <div class="relative mx-auto max-w-64 text-center text-lime-300">
      <svg viewBox="0 0 320 48" class="w-full" aria-hidden="true">
        <path d="M8 40 Q160 -12 312 40" fill="none" stroke="currentColor" stroke-width="3" />
      </svg>
      <p class="text-[10px] tracking-[0.3em] uppercase">{{ t('cinema.screen') }} · LUX</p>
    </div>
    <div class="space-y-4" :aria-label="t('cinema.seats')">
      <div
        v-for="row in rows"
        :key="row"
        class="grid grid-cols-[0.75rem_repeat(8,minmax(0,1fr))] items-center gap-1"
      >
        <span class="text-[10px] uppercase text-zinc-500">{{ row }}</span>
        <button
          v-for="number in 8"
          :key="number"
          :data-testid="`vue-orbit-cinema-seat-${row}${number}`"
          :disabled="occupiedSeats.includes(`${row}${number}`)"
          :aria-label="
            t('cinema.seatLabel', {
              seat: `${row}${number}`.toUpperCase(),
              state: t(
                occupiedSeats.includes(`${row}${number}`) ? 'cinema.occupied' : 'cinema.available',
              ),
            })
          "
          :aria-pressed="selected.includes(`${row}${number}`)"
          class="flex aspect-square items-center justify-center rounded-md transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 disabled:cursor-not-allowed disabled:opacity-20"
          :class="
            selected.includes(`${row}${number}`) ? 'bg-lime-300/15 text-lime-300' : 'text-zinc-500'
          "
          @click="emit('toggle', `${row}${number}`)"
        >
          <HugeiconsIcon :icon="ArmchairIcon" class="size-5" aria-hidden="true" />
        </button>
      </div>
    </div>
    <div class="flex flex-wrap justify-center gap-3 text-[9px] text-zinc-400">
      <span class="flex items-center gap-1"
        ><span class="size-1.5 rounded-full bg-zinc-500"></span>{{ t('cinema.available') }}</span
      >
      <span class="flex items-center gap-1"
        ><span class="size-1.5 rounded-full bg-lime-300"></span>{{ t('cinema.selected') }}</span
      >
      <span class="flex items-center gap-1"
        ><span class="size-1.5 rounded-full bg-zinc-700"></span>{{ t('cinema.occupied') }}</span
      >
    </div>
  </div>
</template>
