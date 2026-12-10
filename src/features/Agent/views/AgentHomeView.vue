<script setup lang="ts">
import { motion } from 'motion-v'
import { useI18n } from 'vue-i18n'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card'
import { Terminal } from '@/shared/components/Terminal'
import { skills, projectSettings } from '../data/agent'

const { entrance } = useAppMotion()
const { t } = useI18n()
</script>

<template>
  <motion.div v-bind="entrance" data-testid="vue-orbit-agent-page" class="space-y-12 py-8 md:py-14">
    <header class="max-w-3xl space-y-5">
      <p class="text-sm font-semibold uppercase tracking-widest text-primary">
        {{ t('agent.eyebrow') }}
      </p>
      <h1 data-testid="vue-orbit-agent-title" class="text-4xl font-bold tracking-tight md:text-5xl">
        {{ t('agent.title') }}
      </h1>
      <p class="text-lg leading-8 text-muted-foreground">{{ t('agent.description') }}</p>
    </header>

    <section aria-labelledby="agent-project-title" class="space-y-6">
      <div class="max-w-3xl space-y-3">
        <h2 id="agent-project-title" class="text-2xl font-bold">{{ t('agent.projectTitle') }}</h2>
        <p class="leading-7 text-muted-foreground">{{ t('agent.projectDescription') }}</p>
      </div>
      <div class="grid gap-4 md:grid-cols-2">
        <Card
          v-for="setting in projectSettings"
          :key="setting.id"
          :data-testid="`vue-orbit-agent-project-${setting.id}`"
          class="min-w-0"
        >
          <CardHeader
            ><CardTitle
              ><h3>{{ t(`agent.project.${setting.id}.title`) }}</h3></CardTitle
            ></CardHeader
          >
          <CardContent class="space-y-3 text-sm leading-7">
            <p class="text-muted-foreground">{{ t(`agent.project.${setting.id}.description`) }}</p>
            <code class="block break-words text-xs">{{ setting.path }}</code>
          </CardContent>
        </Card>
      </div>
    </section>

    <section aria-labelledby="agent-skills-title" class="space-y-6">
      <div class="max-w-3xl space-y-3">
        <h2 id="agent-skills-title" class="text-2xl font-bold">{{ t('agent.skillsTitle') }}</h2>
        <p class="leading-7 text-muted-foreground">{{ t('agent.skillsDescription') }}</p>
        <p class="text-sm leading-7 text-muted-foreground">{{ t('agent.skillsUsage') }}</p>
      </div>
      <div class="space-y-4">
        <details
          v-for="skill in skills"
          :key="skill.id"
          :data-testid="`vue-orbit-agent-skill-${skill.id}`"
          class="min-w-0 rounded-2xl border bg-card text-card-foreground"
        >
          <summary
            :data-testid="`vue-orbit-agent-skill-toggle-${skill.id}`"
            class="cursor-pointer rounded-2xl p-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring md:p-6"
          >
            <span class="inline font-semibold">{{ t(`agent.skills.${skill.id}.title`) }}</span>
            <span class="mt-2 block text-sm leading-7 text-muted-foreground">{{
              t(`agent.skills.${skill.id}.description`)
            }}</span>
          </summary>
          <div class="space-y-5 border-t p-5 md:p-6">
            <dl class="space-y-3 text-sm">
              <div>
                <dt class="font-semibold">{{ t('agent.localFile') }}</dt>
                <dd class="break-words font-mono text-xs leading-6">
                  .agents/skills/{{ skill.id }}/SKILL.md
                </dd>
              </div>
            </dl>
            <Terminal
              :code="skill.instructions"
              :test-scope="`agent-skill-${skill.id}`"
              :title="t(`agent.skills.${skill.id}.title`)"
              class="[&_pre]:whitespace-pre-wrap [&_pre]:break-words"
            />
            <a
              :data-testid="`vue-orbit-agent-skill-download-${skill.id}`"
              :href="skill.url"
              download="SKILL.md"
              class="inline-block rounded-sm text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
              >{{ t('agent.download', { name: skill.id }) }}</a
            >
          </div>
        </details>
      </div>
    </section>
  </motion.div>
</template>
