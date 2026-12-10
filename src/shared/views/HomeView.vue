<script setup lang="ts">
import { motion } from 'motion-v'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { RouterLink } from 'vue-router'
import { I18nT, useI18n } from 'vue-i18n'
import { HugeiconsIcon } from '@hugeicons/vue'
import {
  ArrowRight01Icon,
  CodeIcon,
  Layers01Icon,
  CheckmarkBadge01Icon,
} from '@hugeicons/core-free-icons'
import { Button } from '@/shared/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/ui/card'

const { entrance, interaction } = useAppMotion()
const { t } = useI18n()
</script>

<template>
  <motion.div v-bind="entrance" data-testid="vue-orbit-home-page" class="space-y-16 py-8 md:py-14">
    <section
      data-testid="vue-orbit-home-hero"
      aria-labelledby="home-title"
      class="flex flex-col items-center px-2 py-12 text-center sm:px-6 md:py-20 lg:py-24"
    >
      <RouterLink
        data-testid="vue-orbit-home-about"
        to="/about"
        class="mb-8 inline-flex max-w-full items-center gap-2 rounded-full border p-1 pr-2 text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:gap-3 sm:text-sm"
      >
        <span class="shrink-0 rounded-full bg-foreground px-3 py-1 text-background">Vue Orbit</span>
        <span>{{ t('home.about') }}</span>
        <span
          class="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted"
          aria-hidden="true"
        >
          <HugeiconsIcon :icon="ArrowRight01Icon" class="size-4" />
        </span>
      </RouterLink>
      <h1
        id="home-title"
        data-testid="vue-orbit-home-title"
        class="max-w-4xl text-4xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-5xl md:text-6xl lg:text-7xl"
      >
        {{ t('home.title') }}
      </h1>
      <I18nT
        keypath="home.heroDescription"
        tag="p"
        class="mt-7 max-w-2xl text-base leading-8 text-muted-foreground text-pretty md:text-lg md:leading-9"
      >
        <template #routes>
          <span class="inline-flex items-baseline gap-1 whitespace-nowrap font-medium text-primary"
            ><HugeiconsIcon :icon="CodeIcon" class="size-4 self-center" aria-hidden="true" />{{
              t('home.heroRoutes')
            }}</span
          >
        </template>
        <template #components>
          <span class="inline-flex items-baseline gap-1 whitespace-nowrap font-medium text-primary"
            ><HugeiconsIcon :icon="Layers01Icon" class="size-4 self-center" aria-hidden="true" />{{
              t('home.heroComponents')
            }}</span
          >
        </template>
        <template #tests>
          <span class="inline-flex items-baseline gap-1 whitespace-nowrap font-medium text-primary"
            ><HugeiconsIcon
              :icon="CheckmarkBadge01Icon"
              class="size-4 self-center"
              aria-hidden="true"
            />{{ t('home.heroTests') }}</span
          >
        </template>
      </I18nT>
      <div
        class="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row"
      >
        <Button as-child size="lg" class="h-12 w-full gap-3 rounded-full px-6 text-sm sm:w-auto">
          <RouterLink data-testid="vue-orbit-home-guide" to="/maintenance">
            {{ t('home.guide') }}
            <HugeiconsIcon :icon="ArrowRight01Icon" class="size-4" aria-hidden="true" />
          </RouterLink>
        </Button>
        <Button
          as-child
          variant="ghost"
          size="lg"
          class="h-12 w-full gap-3 rounded-full px-6 text-sm sm:w-auto"
        >
          <RouterLink data-testid="vue-orbit-home-explore-hero" to="/demo">
            {{ t('home.explore') }}
            <HugeiconsIcon :icon="ArrowRight01Icon" class="size-4" aria-hidden="true" />
          </RouterLink>
        </Button>
      </div>
    </section>

    <section aria-labelledby="architecture-title" class="space-y-7">
      <div class="max-w-2xl space-y-3">
        <p class="text-sm font-semibold uppercase tracking-widest text-primary">
          {{ t('home.architecture') }}
        </p>
        <h2 id="architecture-title" class="text-3xl font-bold tracking-tight">
          {{ t('home.architectureTitle') }}
        </h2>
        <p class="leading-7 text-muted-foreground">{{ t('home.architectureDescription') }}</p>
      </div>
      <div class="grid gap-4 md:grid-cols-3">
        <motion.div
          v-for="area in ['features', 'shared', 'stack']"
          :key="area"
          v-bind="interaction"
          :data-testid="`vue-orbit-home-feature-card-${area}`"
          ><Card class="h-full">
            <CardHeader>
              <CardTitle>{{ t(`home.${area}Title`) }}</CardTitle>
              <CardDescription>{{ t(`home.${area}Description`) }}</CardDescription>
            </CardHeader>
            <CardContent class="text-sm leading-6 text-muted-foreground">{{
              t(`home.${area}Body`)
            }}</CardContent>
          </Card></motion.div
        >
      </div>
    </section>

    <section class="flex flex-col justify-between gap-6 border-t pt-8 md:flex-row md:items-center">
      <div class="space-y-2">
        <h2 class="text-2xl font-bold tracking-tight">{{ t('home.startTitle') }}</h2>
        <p class="text-muted-foreground">{{ t('home.startDescription') }}</p>
      </div>
      <Button as-child
        ><RouterLink data-testid="vue-orbit-home-explore-footer" to="/demo">{{
          t('home.explore')
        }}</RouterLink></Button
      >
    </section>
  </motion.div>
</template>
