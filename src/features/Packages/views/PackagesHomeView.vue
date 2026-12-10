<script setup lang="ts">
import { motion } from 'motion-v'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { useI18n } from 'vue-i18n'
import { testKey } from '@/shared/helpers/testKey'
import { packageGroups } from '../data/packages'
const { entrance } = useAppMotion()
const { t } = useI18n()
</script>
<template>
  <motion.div
    v-bind="entrance"
    data-testid="vue-orbit-packages-page"
    class="space-y-10 py-8 md:py-14"
  >
    <section aria-labelledby="packages-title" class="space-y-6">
      <div class="max-w-3xl space-y-3">
        <h1
          data-testid="vue-orbit-packages-title"
          id="packages-title"
          class="text-4xl font-bold tracking-tight md:text-5xl"
        >
          {{ t('packages.title') }}
        </h1>
        <p class="leading-7 text-muted-foreground">{{ t('packages.description') }}</p>
        <p class="text-sm leading-6 text-muted-foreground">{{ t('packages.dependencyNote') }}</p>
      </div>
      <div class="space-y-4">
        <details
          v-for="group in packageGroups"
          :key="group.id"
          :data-testid="`vue-orbit-packages-package-group-${group.id}`"
          :open="group.id === 'application'"
          class="group rounded-2xl border bg-card"
        >
          <summary
            :data-testid="`vue-orbit-packages-package-toggle-${group.id}`"
            class="cursor-pointer rounded-2xl px-6 py-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <h2 class="inline text-lg font-semibold">{{ t(`packages.groups.${group.id}`) }}</h2>
            <span class="ml-3 text-sm text-muted-foreground">{{
              t('packages.packageCount', { count: group.packages.length })
            }}</span>
          </summary>
          <dl class="divide-y border-t px-6">
            <div
              v-for="pkg in group.packages"
              :key="pkg.name"
              :data-testid="`vue-orbit-packages-package-${group.id}-${testKey(pkg.name)}`"
              class="grid gap-2 py-5 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.5fr)] md:gap-6"
            >
              <dt
                :data-testid="`vue-orbit-packages-package-name-${group.id}-${testKey(pkg.name)}`"
                class="break-words font-mono text-sm font-semibold"
              >
                {{ pkg.name }}
              </dt>
              <dd
                :data-testid="`vue-orbit-packages-package-description-${group.id}-${testKey(pkg.name)}`"
                class="text-sm leading-7 text-muted-foreground"
              >
                {{ t(`packages.packages.${pkg.key}`) }}
              </dd>
            </div>
          </dl>
        </details>
      </div>
    </section>
  </motion.div>
</template>
