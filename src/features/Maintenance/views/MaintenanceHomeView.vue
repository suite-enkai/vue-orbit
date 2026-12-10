<script setup lang="ts">
import { motion } from 'motion-v'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { useI18n } from 'vue-i18n'
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card'
import { commandGroups, maintenanceSteps, maintenancePractices } from '../data/commands'
import { learningExamples } from '../data/examples'
import { installationSteps } from '../data/installation'
import { Terminal } from '@/shared/components/Terminal'

const { entrance } = useAppMotion()
const { t } = useI18n()
const setupCommands = 'vp install\ncp .env.example .env\nvp dev'
</script>

<template>
  <motion.div
    v-bind="entrance"
    data-testid="vue-orbit-maintenance-page"
    class="space-y-12 py-8 md:py-14"
  >
    <header class="max-w-3xl space-y-5">
      <p class="text-sm font-semibold uppercase tracking-widest text-primary">Vite+</p>
      <h1
        data-testid="vue-orbit-maintenance-title"
        class="text-4xl font-bold tracking-tight md:text-5xl"
      >
        {{ t('maintenance.title') }}
      </h1>
      <p class="text-lg leading-8 text-muted-foreground">{{ t('maintenance.description') }}</p>
    </header>

    <section aria-labelledby="maintenance-installation-title" class="space-y-5">
      <h2 id="maintenance-installation-title" class="text-2xl font-bold">
        {{ t('maintenance.installation.title') }}
      </h2>
      <p class="max-w-3xl leading-7 text-muted-foreground">
        {{ t('maintenance.installation.description') }}
      </p>
      <div class="grid min-w-0 gap-4 lg:grid-cols-2">
        <Card
          v-for="step in installationSteps"
          :key="step.id"
          :data-testid="`vue-orbit-maintenance-install-${step.id}`"
          class="min-w-0"
        >
          <CardHeader
            ><CardTitle
              ><h3>{{ t(`maintenance.installation.steps.${step.id}.title`) }}</h3></CardTitle
            ></CardHeader
          >
          <CardContent class="min-w-0 space-y-4">
            <p class="text-sm leading-7 text-muted-foreground">
              {{ t(`maintenance.installation.steps.${step.id}.description`) }}
            </p>
            <div class="space-y-2">
              <Terminal
                :code="step.unix"
                :test-scope="`maintenance-install-${step.id}-unix`"
                title="macOS / Linux · Bash"
              />
            </div>
            <div class="space-y-2">
              <Terminal
                :code="step.windows"
                :test-scope="`maintenance-install-${step.id}-windows`"
                title="Windows · PowerShell"
              />
            </div>
            <p class="text-sm leading-7 text-muted-foreground">
              {{ t('maintenance.installation.reopen') }}
            </p>
            <Terminal
              :code="step.verify"
              :test-scope="`maintenance-install-${step.id}-verify`"
              title="Terminal"
            />
            <a
              :data-testid="`vue-orbit-maintenance-install-docs-${step.id}`"
              :href="step.docs"
              class="inline-block rounded-sm text-sm font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >{{ t('maintenance.installation.documentation') }}</a
            >
          </CardContent>
        </Card>
      </div>
      <p class="max-w-3xl text-sm leading-7 text-muted-foreground">
        {{ t('maintenance.installation.troubleshooting') }}
      </p>
    </section>

    <section aria-labelledby="maintenance-learning-title" class="space-y-5">
      <h2 id="maintenance-learning-title" class="text-2xl font-bold">
        {{ t('maintenance.learning.title') }}
      </h2>
      <p class="max-w-3xl leading-7 text-muted-foreground">
        {{ t('maintenance.learning.description') }}
      </p>
      <div data-testid="vue-orbit-maintenance-setup">
        <Terminal :code="setupCommands" test-scope="maintenance-setup" title="Terminal" />
      </div>
      <p class="max-w-3xl text-sm leading-7 text-muted-foreground">
        {{ t('maintenance.learning.setupNote') }}
      </p>
      <div class="grid min-w-0 gap-4 lg:grid-cols-2">
        <Card
          v-for="example in learningExamples"
          :key="example.id"
          :data-testid="`vue-orbit-maintenance-example-${example.id}`"
          class="min-w-0"
        >
          <CardHeader>
            <CardTitle
              ><h3>{{ t(`maintenance.learning.examples.${example.id}.title`) }}</h3></CardTitle
            >
          </CardHeader>
          <CardContent class="min-w-0 space-y-4">
            <p class="text-sm leading-7 text-muted-foreground">
              {{ t(`maintenance.learning.examples.${example.id}.description`) }}
            </p>
            <Terminal
              :code="example.code"
              :test-scope="`maintenance-example-${example.id}`"
              :title="example.path"
            />
            <p class="break-words text-xs leading-6 text-muted-foreground">
              {{ t('maintenance.learning.source') }} <code>{{ example.path }}</code>
            </p>
          </CardContent>
        </Card>
      </div>
      <p class="max-w-3xl leading-7 text-muted-foreground">
        {{ t('maintenance.learning.next') }}
      </p>
    </section>

    <section aria-labelledby="maintenance-commands-title" class="space-y-5">
      <h2 id="maintenance-commands-title" class="text-2xl font-bold">
        {{ t('maintenance.commandsTitle') }}
      </h2>
      <p class="max-w-3xl leading-7 text-muted-foreground">{{ t('maintenance.commandNote') }}</p>
      <div class="space-y-3">
        <details
          v-for="group in commandGroups"
          :key="group.id"
          :data-testid="`vue-orbit-maintenance-group-${group.id}`"
          :open="group.id === 'development'"
          class="rounded-2xl border bg-card"
        >
          <summary
            :data-testid="`vue-orbit-maintenance-toggle-${group.id}`"
            class="cursor-pointer rounded-2xl p-5 font-semibold focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2"
          >
            {{ t(`maintenance.groups.${group.id}`) }}
          </summary>
          <dl class="divide-y px-5 pb-2">
            <div
              v-for="item in group.commands"
              :key="item.id"
              :data-testid="`vue-orbit-maintenance-command-${item.id}`"
              class="grid gap-3 py-4 lg:grid-cols-2 lg:gap-6"
            >
              <dt class="min-w-0">
                <Terminal
                  :code="item.command"
                  :test-scope="`maintenance-command-${group.id}-${item.id}`"
                  title="Terminal"
                />
              </dt>
              <dd class="text-sm leading-7 text-muted-foreground">
                {{ t(`maintenance.commands.${item.id}`) }}
              </dd>
            </div>
          </dl>
        </details>
      </div>
    </section>

    <section aria-labelledby="maintenance-routine-title" class="space-y-5">
      <h2 id="maintenance-routine-title" class="text-2xl font-bold">
        {{ t('maintenance.routineTitle') }}
      </h2>
      <ol class="grid gap-4 md:grid-cols-2">
        <li
          v-for="step in maintenanceSteps"
          :key="step"
          :data-testid="`vue-orbit-maintenance-step-${step}`"
        >
          <Card class="h-full">
            <CardHeader
              ><CardTitle
                ><h3>{{ t(`maintenance.steps.${step}.title`) }}</h3></CardTitle
              ></CardHeader
            >
            <CardContent class="text-sm leading-7 text-muted-foreground">{{
              t(`maintenance.steps.${step}.description`)
            }}</CardContent>
          </Card>
        </li>
      </ol>
    </section>

    <section
      aria-labelledby="maintenance-practices-title"
      class="space-y-5 rounded-3xl border bg-muted/30 p-6 md:p-8"
    >
      <h2 id="maintenance-practices-title" class="text-2xl font-bold">
        {{ t('maintenance.practicesTitle') }}
      </h2>
      <dl class="grid gap-6 md:grid-cols-2">
        <div
          v-for="practice in maintenancePractices"
          :key="practice"
          :data-testid="`vue-orbit-maintenance-practice-${practice}`"
          class="space-y-2"
        >
          <dt class="font-semibold">{{ t(`maintenance.practices.${practice}.title`) }}</dt>
          <dd class="text-sm leading-7 text-muted-foreground">
            {{ t(`maintenance.practices.${practice}.description`) }}
          </dd>
        </div>
      </dl>
      <p class="text-sm leading-7 text-muted-foreground">{{ t('maintenance.references') }}</p>
    </section>
  </motion.div>
</template>
