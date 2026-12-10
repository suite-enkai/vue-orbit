<script setup lang="ts">
import { Skeleton } from '@/shared/ui/skeleton'
</script>

<template>
  <div data-testid="vue-orbit-dashboard-skeleton" aria-hidden="true" class="space-y-5">
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <div
        v-for="metric in ['employees', 'vacancies', 'hires', 'retention']"
        :key="metric"
        :data-testid="`vue-orbit-dashboard-skeleton-metric-${metric}`"
        class="space-y-4 rounded-2xl border bg-card p-6"
      >
        <div class="flex items-center justify-between gap-4">
          <Skeleton class="h-4 w-28" /><Skeleton class="size-8 rounded-xl" />
        </div>
        <Skeleton class="h-9 w-20" /><Skeleton class="h-3 w-36 max-w-full" />
      </div>
    </div>
    <div class="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
      <div
        data-testid="vue-orbit-dashboard-skeleton-chart"
        class="space-y-6 rounded-2xl border bg-card p-6"
      >
        <Skeleton class="h-5 w-44" /><Skeleton class="h-3 w-56 max-w-full" />
        <div class="flex h-56 items-end gap-4 border-b px-4">
          <Skeleton class="h-2/5 flex-1" /><Skeleton class="h-3/5 flex-1" /><Skeleton
            class="h-1/2 flex-1"
          /><Skeleton class="h-4/5 flex-1" /><Skeleton class="h-3/5 flex-1" /><Skeleton
            class="h-full flex-1"
          />
        </div>
      </div>
      <div
        data-testid="vue-orbit-dashboard-skeleton-pipeline"
        class="space-y-6 rounded-2xl border bg-card p-6"
      >
        <Skeleton class="h-5 w-40" />
        <Skeleton class="h-9 w-full" /><Skeleton class="h-9 w-4/5" /><Skeleton
          class="h-9 w-3/5"
        /><Skeleton class="h-9 w-2/5" /><Skeleton class="h-9 w-1/5" />
      </div>
    </div>
    <div
      data-testid="vue-orbit-dashboard-skeleton-candidates"
      class="space-y-6 rounded-2xl border bg-card p-6"
    >
      <Skeleton class="h-5 w-48" /><Skeleton class="h-9 w-full sm:w-72" />
      <div
        v-for="row in ['primary', 'secondary', 'tertiary']"
        :key="row"
        class="flex items-center gap-4 border-t pt-5"
      >
        <Skeleton class="size-10 shrink-0 rounded-full" />
        <div class="flex-1 space-y-3">
          <Skeleton class="h-4 w-2/5" /><Skeleton class="h-3 w-3/5" />
        </div>
        <Skeleton class="h-6 w-16" />
      </div>
    </div>
    <div class="grid gap-5 lg:grid-cols-3">
      <div
        v-for="panel in ['team', 'jobs']"
        :key="panel"
        :data-testid="`vue-orbit-dashboard-skeleton-panel-${panel}`"
        class="space-y-5 rounded-2xl border bg-card p-6"
        :class="panel === 'jobs' ? 'lg:col-span-2' : ''"
      >
        <Skeleton class="h-5 w-40" /><Skeleton class="h-3 w-4/5" /><Skeleton class="h-36 w-full" />
      </div>
    </div>
    <div class="grid gap-5 lg:grid-cols-2">
      <div
        v-for="panel in ['agenda', 'onboarding']"
        :key="panel"
        :data-testid="`vue-orbit-dashboard-skeleton-secondary-${panel}`"
        class="space-y-5 rounded-2xl border bg-card p-6"
      >
        <Skeleton class="h-5 w-40" /><Skeleton class="h-3 w-4/5" /><Skeleton class="h-40 w-full" />
      </div>
    </div>
  </div>
</template>
