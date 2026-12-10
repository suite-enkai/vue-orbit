<script setup lang="ts">
import { motion } from 'motion-v'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import { Button } from '@/shared/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card'
import { useTheme, themeOptions } from '@/shared/composables/useTheme'

const { entrance } = useAppMotion()
const { t } = useI18n()
const { theme } = useTheme()
const scale = [
  { tone: '50', class: 'bg-primary-50' },
  { tone: '100', class: 'bg-primary-100' },
  { tone: '200', class: 'bg-primary-200' },
  { tone: '300', class: 'bg-primary-300' },
  { tone: '400', class: 'bg-primary-400' },
  { tone: '500', class: 'bg-primary-500' },
  { tone: '600', class: 'bg-primary-600' },
  { tone: '700', class: 'bg-primary-700' },
  { tone: '800', class: 'bg-primary-800' },
  { tone: '900', class: 'bg-primary-900' },
  { tone: '950', class: 'bg-primary-950' },
]
const palette = [
  { name: 'primary', class: 'bg-primary text-primary-foreground', pair: 'primary-foreground' },
  {
    name: 'secondary',
    class: 'bg-secondary text-secondary-foreground',
    pair: 'secondary-foreground',
  },
  { name: 'accent', class: 'bg-accent text-accent-foreground', pair: 'accent-foreground' },
  { name: 'background', class: 'bg-background text-foreground', pair: 'foreground' },
  { name: 'card', class: 'bg-card text-card-foreground', pair: 'card-foreground' },
  { name: 'muted', class: 'bg-muted text-muted-foreground', pair: 'muted-foreground' },
]
const variants = ['default', 'secondary', 'outline'] as const
const buttonExample =
  '<Button>…</Button>\n<Button variant="secondary">…</Button>\n<Button variant="outline">…</Button>'
</script>

<template>
  <motion.div v-bind="entrance" data-testid="vue-orbit-about-page" class="space-y-16 py-8 md:py-14">
    <header class="max-w-3xl space-y-5">
      <p class="text-sm font-semibold uppercase tracking-widest text-primary">
        {{ t('about.eyebrow') }}
      </p>
      <h1 data-testid="vue-orbit-about-title" class="text-4xl font-bold tracking-tight md:text-5xl">
        {{ t('about.title') }}
      </h1>
      <p data-testid="vue-orbit-about-description" class="text-lg leading-8 text-muted-foreground">
        {{ t('about.description') }}
      </p>
      <p data-testid="vue-orbit-about-author" class="leading-7 text-muted-foreground">
        {{ t('about.author') }}
      </p>
      <a
        data-testid="vue-orbit-about-enkai-link"
        href="https://enkai.cc"
        class="inline-block font-medium text-primary underline underline-offset-4 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >{{ t('about.enkaiLink') }}</a
      >
    </header>

    <section aria-labelledby="project-title" class="space-y-6">
      <div class="max-w-3xl space-y-3">
        <h2
          data-testid="vue-orbit-about-project-title"
          id="project-title"
          class="text-2xl font-bold tracking-tight md:text-3xl"
        >
          {{ t('about.projectTitle') }}
        </h2>
        <p class="leading-7 text-muted-foreground">{{ t('about.projectDescription') }}</p>
      </div>
      <div class="grid gap-4 md:grid-cols-3">
        <Card v-for="topic in ['architecture', 'example', 'quality']" :key="topic">
          <CardHeader
            ><CardTitle><h3>{{ t(`about.project.${topic}.title`) }}</h3></CardTitle></CardHeader
          >
          <CardContent class="text-sm leading-7 text-muted-foreground">{{
            t(`about.project.${topic}.description`)
          }}</CardContent>
        </Card>
      </div>
    </section>

    <section
      aria-labelledby="design-title"
      class="space-y-10 rounded-3xl border bg-muted/30 p-5 sm:p-6 md:p-8"
    >
      <div class="max-w-3xl space-y-3">
        <h2
          data-testid="vue-orbit-about-design-title"
          id="design-title"
          class="text-2xl font-bold tracking-tight md:text-3xl"
        >
          {{ t('about.designTitle') }}
        </h2>
        <p class="leading-7 text-muted-foreground">{{ t('about.designDescription') }}</p>
      </div>

      <div class="space-y-4">
        <h3 class="text-xl font-semibold">{{ t('about.colorGuide.scaleTitle') }}</h3>
        <p class="max-w-3xl text-sm leading-7 text-muted-foreground">
          {{ t('about.colorGuide.scaleDescription') }}
        </p>
        <ul class="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          <li
            v-for="color in scale"
            :key="color.tone"
            :data-testid="`vue-orbit-about-tone-${color.tone}`"
            class="space-y-2"
          >
            <span class="block h-16 rounded-xl border" :class="color.class" aria-hidden="true" />
            <code class="block text-center text-xs">primary-{{ color.tone }}</code>
          </li>
        </ul>
        <p class="text-sm leading-7 text-muted-foreground">{{ t('about.colorGuide.scaleNote') }}</p>
      </div>

      <div class="space-y-4">
        <h3 class="text-xl font-semibold">{{ t('about.paletteTitle') }}</h3>
        <p class="max-w-3xl text-sm leading-7 text-muted-foreground">
          {{ t('about.colorGuide.tokensDescription') }}
        </p>
        <ul class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <li
            v-for="color in palette"
            :key="color.name"
            :data-testid="`vue-orbit-about-token-${color.name}`"
            class="overflow-hidden rounded-2xl border bg-card text-card-foreground"
          >
            <div
              class="flex min-h-20 items-center justify-between gap-3 border-b p-4"
              :class="color.class"
            >
              <span class="font-medium">{{ t(`about.palette.${color.name}`) }}</span>
              <span class="text-2xl font-semibold" aria-hidden="true">Aa</span>
            </div>
            <div class="space-y-2 p-4">
              <p class="text-sm leading-6 text-muted-foreground">
                {{ t(`about.colorGuide.roles.${color.name}`) }}
              </p>
              <code class="block break-words text-xs leading-6"
                >bg-{{ color.name }}<br />text-{{ color.pair }}</code
              >
            </div>
          </li>
        </ul>
      </div>

      <div class="space-y-5">
        <div class="max-w-3xl space-y-3">
          <h3 class="text-xl font-semibold">{{ t('about.colorGuide.modesTitle') }}</h3>
          <p class="text-sm leading-7 text-muted-foreground">
            {{ t('about.colorGuide.modesDescription') }}
          </p>
        </div>
        <dl class="grid gap-4 md:grid-cols-3">
          <div
            v-for="mode in themeOptions"
            :key="mode"
            class="space-y-2 border-l-2 border-primary pl-4"
          >
            <dt class="font-semibold">{{ t(`preferences.themes.${mode}.label`) }}</dt>
            <dd class="text-sm leading-6 text-muted-foreground">
              {{ t(`about.colorGuide.modes.${mode}`) }}
            </dd>
          </div>
        </dl>
        <div class="space-y-4 rounded-2xl border bg-background p-4 text-foreground sm:p-6">
          <p id="about-theme-example-label" class="text-sm font-medium">
            {{ t('about.colorGuide.tryTheme') }}
          </p>
          <div
            role="group"
            aria-labelledby="about-theme-example-label"
            class="flex flex-wrap gap-2"
          >
            <Button
              v-for="mode in themeOptions"
              :key="mode"
              :variant="theme === mode ? 'default' : 'outline'"
              :aria-pressed="theme === mode"
              :data-testid="`vue-orbit-about-theme-${mode}`"
              @click="theme = mode"
            >
              {{ t(`preferences.themes.${mode}.label`) }}
            </Button>
          </div>
          <Card data-testid="vue-orbit-about-theme-preview" class="gap-4">
            <CardHeader>
              <CardTitle><h4>{{ t('about.colorGuide.previewTitle') }}</h4></CardTitle>
            </CardHeader>
            <CardContent class="space-y-4">
              <p class="text-sm leading-6 text-muted-foreground">
                {{ t('about.colorGuide.previewDescription') }}
              </p>
              <div class="flex flex-wrap gap-3">
                <Button
                  v-for="variant in variants"
                  :key="variant"
                  as="span"
                  :variant="variant"
                  :data-testid="`vue-orbit-about-variant-${variant}`"
                  >{{ t(`about.colorGuide.variants.${variant}`) }}</Button
                >
              </div>
              <p class="text-xs leading-6 text-muted-foreground">
                {{ t('about.colorGuide.previewCaption') }}
              </p>
            </CardContent>
          </Card>
          <code class="block break-words text-xs leading-6"
            >bg-background text-foreground<br />bg-card text-card-foreground<br />bg-primary
            text-primary-foreground</code
          >
        </div>
      </div>

      <div class="grid gap-5 lg:grid-cols-2">
        <div class="space-y-3">
          <h3 class="text-xl font-semibold">{{ t('about.colorGuide.shadcnTitle') }}</h3>
          <p class="text-sm leading-7 text-muted-foreground">
            {{ t('about.colorGuide.shadcnDescription') }}
          </p>
          <p class="text-sm leading-7 text-muted-foreground">
            {{ t('about.colorGuide.configDescription') }}
          </p>
        </div>
        <pre
          class="min-w-0 overflow-x-auto rounded-2xl border bg-background p-5 text-xs leading-7 text-foreground"
        ><code>{{ buttonExample }}</code></pre>
      </div>
      <p class="max-w-3xl border-t pt-5 text-sm leading-7 text-muted-foreground">
        {{ t('about.designPractice') }}
      </p>
    </section>

    <section aria-labelledby="ai-title" class="space-y-6">
      <div class="max-w-3xl space-y-3">
        <h2
          data-testid="vue-orbit-about-ai-title"
          id="ai-title"
          class="text-2xl font-bold tracking-tight md:text-3xl"
        >
          {{ t('about.aiTitle') }}
        </h2>
        <p class="leading-7 text-muted-foreground">{{ t('about.aiDescription') }}</p>
      </div>
      <div class="grid gap-4 md:grid-cols-3">
        <Card v-for="topic in ['instructions', 'context', 'feedback']" :key="topic">
          <CardHeader
            ><CardTitle><h3>{{ t(`about.ai.${topic}.title`) }}</h3></CardTitle></CardHeader
          >
          <CardContent class="text-sm leading-7 text-muted-foreground">{{
            t(`about.ai.${topic}.description`)
          }}</CardContent>
        </Card>
      </div>
      <div class="space-y-3 rounded-2xl border bg-card p-6">
        <h3 class="font-semibold">{{ t('about.promptTitle') }}</h3>
        <blockquote class="border-l-2 border-primary pl-4 text-sm leading-7 text-muted-foreground">
          {{ t('about.prompt') }}
        </blockquote>
      </div>
    </section>

    <section class="flex flex-col justify-between gap-6 border-t pt-8 md:flex-row md:items-center">
      <div class="max-w-2xl space-y-2">
        <h2 class="text-2xl font-semibold">{{ t('about.nextTitle') }}</h2>
        <p class="leading-7 text-muted-foreground">{{ t('about.nextDescription') }}</p>
      </div>
      <Button as-child
        ><RouterLink data-testid="vue-orbit-about-explore" to="/demo">{{
          t('about.demoLink')
        }}</RouterLink></Button
      >
    </section>
  </motion.div>
</template>
