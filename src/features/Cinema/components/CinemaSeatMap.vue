<script setup lang="ts">
import { Button } from '@/shared/ui/button'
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
    <div class="relative mx-auto max-w-64 text-center text-primary">
      <svg viewBox="0 0 320 48" class="w-full" aria-hidden="true">
        <path d="M8 40 Q160 -12 312 40" fill="none" stroke="currentColor" stroke-width="3" />
      </svg>
      <p class="text-xs tracking-[0.3em] uppercase">{{ t('cinema.screen') }} · LUX</p>
    </div>
    <div class="space-y-4" :aria-label="t('cinema.seats')">
      <div
        v-for="row in rows"
        :key="row"
        class="grid grid-cols-[0.75rem_repeat(8,minmax(0,1fr))] items-center gap-1"
      >
        <span class="text-xs uppercase text-muted-foreground">{{ row }}</span>
        <Button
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
          size="icon-xs"
          class="size-full aspect-square"
          :variant="selected.includes(`${row}${number}`) ? 'default' : 'ghost'"
          @click="emit('toggle', `${row}${number}`)"
        >
          <HugeiconsIcon :icon="ArmchairIcon" class="size-5" aria-hidden="true" />
        </Button>
      </div>
    </div>
    <div class="flex flex-wrap justify-center gap-3 text-xs text-muted-foreground">
      <span class="flex items-center gap-1"
        ><span class="size-1.5 rounded-full bg-muted-foreground"></span
        >{{ t('cinema.available') }}</span
      >
      <span class="flex items-center gap-1"
        ><span class="size-1.5 rounded-full bg-primary"></span>{{ t('cinema.selected') }}</span
      >
      <span class="flex items-center gap-1"
        ><span class="size-1.5 rounded-full bg-muted-foreground/40"></span
        >{{ t('cinema.occupied') }}</span
      >
    </div>
  </div>
</template>
