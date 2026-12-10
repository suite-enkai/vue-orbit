<script setup lang="ts">
import { ref } from 'vue'
import { testKey } from '@/shared/helpers/testKey'
import { useI18n } from 'vue-i18n'
import { Button } from '@/shared/ui/button'
import { Progress } from '@/shared/ui/progress'
import { initials } from '../composables/formatters'
import type { Onboarding } from '../schemas/dashboard'

defineProps<{ testScope: string; people: Onboarding[] }>()
const { t } = useI18n()
const completed = ref(new Set<string>())
const isDone = (person: Onboarding, task: Onboarding['tasks'][number]) =>
  task.done || completed.value.has(`${person.id}:${task.id}`)
const doneCount = (person: Onboarding) => person.tasks.filter((task) => isDone(person, task)).length
function nextTask(person: Onboarding) {
  return person.tasks.find((task) => !isDone(person, task))
}
function completeNext(person: Onboarding) {
  const task = nextTask(person)
  if (task) completed.value.add(`${person.id}:${task.id}`)
}
</script>

<template>
  <div :data-testid="`vue-orbit-onboarding-${testScope}-root`" class="space-y-5">
    <p
      :data-testid="`vue-orbit-onboarding-${testScope}-empty`"
      v-if="!people.length"
      class="py-4 text-sm text-muted-foreground"
    >
      {{ t('dashboard.onboarding.empty') }}
    </p>
    <article
      v-for="person in people"
      :key="person.id"
      :data-testid="`vue-orbit-onboarding-${testScope}-person-${testKey(person.id)}`"
      class="space-y-3"
      :aria-label="person.name"
    >
      <div class="flex items-center gap-3">
        <span
          class="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-foreground"
          >{{ initials(person.name) }}</span
        >
        <div class="min-w-0 flex-1">
          <h3 class="text-sm font-medium">{{ person.name }}</h3>
          <p class="text-xs text-muted-foreground">
            {{
              t('dashboard.onboarding.progress', {
                count: doneCount(person),
                total: person.tasks.length,
              })
            }}
          </p>
        </div>
        <span class="text-xs font-semibold tabular-nums"
          >{{ Math.round((doneCount(person) / person.tasks.length) * 100) }}%</span
        >
      </div>
      <Progress
        :data-testid="`vue-orbit-onboarding-${testScope}-progress-${testKey(person.id)}`"
        :model-value="(doneCount(person) / person.tasks.length) * 100"
        :aria-label="t('dashboard.onboarding.progressLabel', { name: person.name })"
        class="h-1.5"
      />
      <div class="flex flex-wrap items-center justify-between gap-2">
        <p
          :data-testid="`vue-orbit-onboarding-${testScope}-status-${testKey(person.id)}`"
          class="text-xs text-muted-foreground"
        >
          {{
            nextTask(person)
              ? t(`dashboard.tasks.${nextTask(person)!.id}`)
              : t('dashboard.onboarding.complete')
          }}
        </p>
        <Button
          size="xs"
          variant="ghost"
          :disabled="!nextTask(person)"
          :aria-label="t('dashboard.onboarding.nextLabel', { name: person.name })"
          :data-testid="`vue-orbit-onboarding-${testScope}-next-${testKey(person.id)}`"
          @click="completeNext(person)"
          >{{ t('dashboard.onboarding.next') }}</Button
        >
      </div>
    </article>
    <p class="border-t pt-3 text-xs leading-5 text-muted-foreground">
      {{ t('dashboard.onboarding.local') }}
    </p>
  </div>
</template>
