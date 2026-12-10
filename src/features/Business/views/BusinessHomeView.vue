<script setup lang="ts">
import { testKey } from '@/shared/helpers/testKey'
import { computed, ref } from 'vue'
import { motion } from 'motion-v'
import { useI18n } from 'vue-i18n'
import { useQuery } from '@pinia/colada'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { HugeiconsIcon } from '@hugeicons/vue'
import {
  ArrowDown01Icon,
  Briefcase01Icon,
  Calendar03Icon,
  Download04Icon,
  Tick02Icon,
  UserAdd01Icon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons'
import { Alert, AlertTitle, AlertDescription } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Badge } from '@/shared/ui/badge'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/shared/ui/card'
import { Progress } from '@/shared/ui/progress'
import { Spinner } from '@/shared/ui/spinner'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import RecruitmentChart from '../components/RecruitmentChart.vue'
import CandidateTable from '../components/CandidateTable.vue'
import OnboardingList from '../components/OnboardingList.vue'
import DashboardSkeleton from '../components/DashboardSkeleton.vue'
import DemoReveal from '../components/DemoReveal.vue'
import AnimatedNumber from '../components/AnimatedNumber.vue'
import { fetchDashboard } from '../services/demo'
import { useDashboard } from '../composables/useDashboard'
import { DEMO_FLUID_EASE } from '../composables/useAnimatedNumber'
import { provideDemoRevealSequence } from '../composables/useDemoRevealSequence'
import { formatDate, initials } from '../composables/formatters'
import { DepartmentIdSchema } from '../schemas/dashboard'

const { t, locale } = useI18n()
const { reducedMotion, interaction } = useAppMotion()
provideDemoRevealSequence()
const { data, error, isPending, refetch } = useQuery({
  key: ['demo', 'dashboard'],
  query: fetchDashboard,
})
const {
  department,
  period,
  departments,
  jobs,
  candidates,
  onboarding,
  interviews,
  chart,
  totals,
  pipeline,
} = useDashboard(data)
const exported = ref(false)
const number = (value: number) => new Intl.NumberFormat(locale.value).format(Math.round(value))
const percent = (value: number) =>
  new Intl.NumberFormat(locale.value, {
    style: 'percent',
    maximumFractionDigits: 1,
  }).format(Math.round(value * 10) / 1000)
const metrics = computed(() => [
  {
    id: 'employees',
    rawValue: totals.value.employees,
    value: number(totals.value.employees),
    format: number,
    icon: UserGroupIcon,
  },
  {
    id: 'vacancies',
    rawValue: totals.value.vacancies,
    value: number(totals.value.vacancies),
    format: number,
    icon: Briefcase01Icon,
  },
  {
    id: 'hires',
    rawValue: totals.value.hires,
    value: number(totals.value.hires),
    format: number,
    icon: UserAdd01Icon,
  },
  {
    id: 'retention',
    rawValue: totals.value.retention,
    value: percent(totals.value.retention),
    format: percent,
    icon: Tick02Icon,
  },
])
const activeJobs = computed(() => jobs.value.filter((job) => job.status === 'open'))
function interviewCandidateName(id: string) {
  return candidates.value.find((candidate) => candidate.id === id)!.name
}
function exportReport() {
  const rows = [
    [t('dashboard.export.metric'), t('dashboard.export.value')],
    [
      t('dashboard.filters.department'),
      department.value === 'all'
        ? t('dashboard.filters.all')
        : t(`dashboard.departments.${department.value}`),
    ],
    [t('dashboard.filters.period'), t('dashboard.filters.months', { count: period.value })],
    ...metrics.value.map((metric) => [t(`dashboard.metrics.${metric.id}.label`), metric.value]),
  ]
  const csv =
    '\uFEFF' +
    rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `peopleops-${department.value}-${period.value}m.csv`
  anchor.click()
  URL.revokeObjectURL(url)
  exported.value = true
}
</script>

<template>
  <div
    data-testid="vue-orbit-dashboard-page"
    :aria-busy="isPending"
    class="min-w-0 space-y-6 py-3 md:py-5"
  >
    <header class="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
      <div class="space-y-2">
        <div class="flex flex-wrap items-center gap-3">
          <p class="text-xs font-medium tracking-wide text-muted-foreground">
            {{ t('dashboard.workspace') }}
          </p>
          <Badge variant="outline" class="gap-1.5 text-[10px] font-normal"
            ><span class="size-1.5 rounded-full bg-primary" />{{ t('dashboard.mock') }}</Badge
          >
        </div>
        <h1 data-testid="vue-orbit-dashboard-title" class="text-3xl font-bold tracking-tight">
          {{ t('dashboard.title') }}
        </h1>
        <p class="text-sm leading-6 text-muted-foreground">{{ t('dashboard.description') }}</p>
      </div>
      <Button
        variant="outline"
        class="w-fit gap-2"
        :disabled="isPending || Boolean(error) || !data?.departments.length"
        data-testid="vue-orbit-dashboard-export"
        @click="exportReport"
        ><HugeiconsIcon :icon="Download04Icon" class="size-4" aria-hidden="true" />{{
          t('dashboard.export.button')
        }}</Button
      >
    </header>

    <div class="flex flex-wrap items-center justify-between gap-3 border-y py-3">
      <div class="flex items-center gap-2 text-sm font-medium">
        <span class="size-2 rounded-full bg-primary" />{{ t('dashboard.overview') }}
      </div>
      <div class="flex flex-wrap gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger as-child
            ><Button
              variant="outline"
              size="sm"
              class="gap-2"
              data-testid="vue-orbit-dashboard-department-trigger"
              :disabled="isPending || Boolean(error) || !data?.departments.length"
              :aria-label="t('dashboard.filters.department')"
              >{{
                department === 'all'
                  ? t('dashboard.filters.all')
                  : t(`dashboard.departments.${department}`)
              }}<HugeiconsIcon :icon="ArrowDown01Icon" class="size-3" aria-hidden="true" /></Button
          ></DropdownMenuTrigger>
          <DropdownMenuContent
            data-testid="vue-orbit-dashboard-department-menu"
            align="end"
            class="w-56"
          >
            <DropdownMenuRadioGroup
              v-model="department"
              :aria-label="t('dashboard.filters.department')"
            >
              <DropdownMenuRadioItem data-testid="vue-orbit-dashboard-department-all" value="all">{{
                t('dashboard.filters.all')
              }}</DropdownMenuRadioItem>
              <DropdownMenuRadioItem
                v-for="value in DepartmentIdSchema.options"
                :key="value"
                :data-testid="`vue-orbit-dashboard-department-${value}`"
                :value="value"
                >{{ t(`dashboard.departments.${value}`) }}</DropdownMenuRadioItem
              >
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger as-child
            ><Button
              variant="outline"
              size="sm"
              class="gap-2"
              data-testid="vue-orbit-dashboard-period-trigger"
              :disabled="isPending || Boolean(error) || !data?.departments.length"
              :aria-label="t('dashboard.filters.period')"
              ><HugeiconsIcon :icon="Calendar03Icon" class="size-4" aria-hidden="true" />{{
                t('dashboard.filters.months', { count: period })
              }}<HugeiconsIcon :icon="ArrowDown01Icon" class="size-3" aria-hidden="true" /></Button
          ></DropdownMenuTrigger>
          <DropdownMenuContent
            data-testid="vue-orbit-dashboard-period-menu"
            align="end"
            class="w-48"
            ><DropdownMenuRadioGroup v-model="period" :aria-label="t('dashboard.filters.period')"
              ><DropdownMenuRadioItem
                :data-testid="`vue-orbit-dashboard-period-${value}`"
                v-for="value in ['3', '6']"
                :key="value"
                :value="value"
                >{{ t('dashboard.filters.months', { count: value }) }}</DropdownMenuRadioItem
              ></DropdownMenuRadioGroup
            ></DropdownMenuContent
          >
        </DropdownMenu>
      </div>
    </div>
    <p
      data-testid="vue-orbit-dashboard-export-success"
      v-if="exported"
      role="status"
      class="text-xs text-muted-foreground"
    >
      {{ t('dashboard.export.success') }}
    </p>

    <div data-testid="vue-orbit-dashboard-loading" v-if="isPending" class="space-y-5">
      <div class="flex items-center gap-3 text-sm text-muted-foreground">
        <Spinner
          data-testid="vue-orbit-dashboard-loading-spinner"
          :aria-label="t('dashboard.loading')"
        /><span>{{ t('dashboard.loading') }}</span>
      </div>
      <DashboardSkeleton />
    </div>
    <Alert data-testid="vue-orbit-dashboard-error" v-else-if="error" variant="destructive"
      ><AlertTitle>{{ t('dashboard.error') }}</AlertTitle
      ><AlertDescription>{{ t('dashboard.errorDescription') }}</AlertDescription
      ><Button
        data-testid="vue-orbit-dashboard-retry"
        variant="outline"
        class="mt-3"
        @click="refetch()"
        >{{ t('dashboard.retry') }}</Button
      ></Alert
    >
    <p
      data-testid="vue-orbit-dashboard-empty"
      v-else-if="!data?.departments.length"
      role="status"
      class="py-20 text-center text-muted-foreground"
    >
      {{ t('dashboard.empty') }}
    </p>
    <div v-else data-testid="vue-orbit-dashboard-results" class="space-y-5">
      <section
        class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        :aria-label="t('dashboard.metrics.title')"
      >
        <DemoReveal
          v-for="(metric, index) in metrics"
          :key="metric.id"
          :region="`metric-${metric.id}`"
          :order="index + 1"
          :title="t(`dashboard.metrics.${metric.id}.label`)"
          kind="metric"
        >
          <template #default="{ revealed }">
            <motion.div v-bind="interaction" class="h-full">
              <Card
                :data-testid="`vue-orbit-dashboard-metric-${metric.id}`"
                class="h-full transition-colors duration-300"
                :class="
                  metric.id === 'employees'
                    ? 'bg-primary/5 ring-primary/20 hover:ring-primary/35'
                    : 'hover:ring-primary/20'
                "
              >
                <CardHeader class="flex flex-row items-center justify-between gap-2"
                  ><h2 class="text-sm font-medium text-muted-foreground">
                    {{ t(`dashboard.metrics.${metric.id}.label`) }}
                  </h2>
                  <motion.span
                    :initial="false"
                    :animate="{
                      opacity: revealed || reducedMotion ? 1 : 0,
                      scale: revealed || reducedMotion ? 1 : 0.78,
                    }"
                    :transition="{
                      duration: reducedMotion ? 0 : 0.38,
                      delay: reducedMotion || !revealed ? 0 : 0.08,
                      ease: DEMO_FLUID_EASE,
                    }"
                    class="flex size-8 items-center justify-center rounded-xl bg-muted/60"
                    ><HugeiconsIcon
                      :icon="metric.icon"
                      class="size-4 text-muted-foreground"
                      aria-hidden="true" /></motion.span
                ></CardHeader>
                <CardContent class="space-y-2"
                  ><p class="text-3xl font-semibold tracking-tight tabular-nums">
                    <AnimatedNumber
                      :value="metric.rawValue"
                      :active="revealed"
                      :format="metric.format"
                    />
                  </p>
                  <p class="text-xs text-muted-foreground">
                    {{ t(`dashboard.metrics.${metric.id}.hint`) }}
                  </p></CardContent
                >
              </Card>
            </motion.div>
          </template>
        </DemoReveal>
      </section>

      <div class="grid gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <DemoReveal region="chart" :order="5" :title="t('dashboard.chart.title')" kind="chart">
          <template #default="{ revealed }">
            <Card class="h-full">
              <CardHeader
                ><CardTitle><h2>{{ t('dashboard.chart.title') }}</h2></CardTitle
                ><CardDescription>{{
                  t('dashboard.chart.description')
                }}</CardDescription></CardHeader
              >
              <CardContent
                ><RecruitmentChart test-scope="dashboard" :months="chart" :revealed="revealed"
              /></CardContent>
            </Card>
          </template>
        </DemoReveal>
        <DemoReveal region="pipeline" :order="6" :title="t('dashboard.pipeline.title')" kind="list">
          <template #default="{ revealed }">
            <Card class="h-full">
              <CardHeader
                ><CardTitle><h2>{{ t('dashboard.pipeline.title') }}</h2></CardTitle
                ><CardDescription>{{
                  t('dashboard.pipeline.description')
                }}</CardDescription></CardHeader
              >
              <CardContent class="space-y-4">
                <motion.div
                  :data-testid="`vue-orbit-dashboard-pipeline-${stage.id}`"
                  v-for="(stage, index) in pipeline"
                  :key="stage.id"
                  :initial="false"
                  :animate="{
                    opacity: revealed || reducedMotion ? 1 : 0,
                    x: revealed || reducedMotion ? 0 : -10,
                  }"
                  :transition="{
                    duration: reducedMotion ? 0 : 0.42,
                    delay: reducedMotion || !revealed ? 0 : 0.06 + index * 0.065,
                    ease: DEMO_FLUID_EASE,
                  }"
                  class="space-y-1.5"
                >
                  <div class="flex items-center justify-between text-xs">
                    <span class="text-muted-foreground">{{
                      t(`dashboard.pipeline.${stage.id}`)
                    }}</span
                    ><span class="font-semibold tabular-nums"
                      ><AnimatedNumber :value="stage.value" :active="revealed" :format="number"
                    /></span>
                  </div>
                  <Progress
                    :model-value="
                      revealed || reducedMotion
                        ? pipeline[0]?.value
                          ? (stage.value / pipeline[0].value) * 100
                          : 0
                        : 0
                    "
                    :aria-label="t(`dashboard.pipeline.${stage.id}`)"
                    :style="{
                      '--pipeline-delay':
                        reducedMotion || !revealed ? '0ms' : `${80 + index * 65}ms`,
                    }"
                    :class="[
                      'h-1.5',
                      reducedMotion
                        ? '[&_[data-slot=progress-indicator]]:duration-0'
                        : '[&_[data-slot=progress-indicator]]:duration-700 [&_[data-slot=progress-indicator]]:ease-[cubic-bezier(0.22,1,0.36,1)] [&_[data-slot=progress-indicator]]:[transition-delay:var(--pipeline-delay)]',
                    ]"
                  />
                </motion.div>
              </CardContent>
            </Card>
          </template>
        </DemoReveal>
      </div>

      <DemoReveal
        region="candidates"
        :order="7"
        :title="t('dashboard.candidates.title')"
        kind="table"
      >
        <Card class="min-w-0 gap-0">
          <CardHeader class="pb-5"
            ><CardTitle
              ><h2 data-testid="vue-orbit-dashboard-candidates-title">
                {{ t('dashboard.candidates.title') }}
              </h2></CardTitle
            ><CardDescription>{{
              t('dashboard.candidates.description')
            }}</CardDescription></CardHeader
          >
          <CandidateTable test-scope="dashboard" :candidates="candidates" :jobs="jobs" />
        </Card>
      </DemoReveal>

      <div class="grid items-start gap-5 lg:grid-cols-3">
        <DemoReveal region="team" :order="8" :title="t('dashboard.team.title')" kind="list">
          <template #default="{ revealed }">
            <Card>
              <CardHeader
                ><CardTitle><h2>{{ t('dashboard.team.title') }}</h2></CardTitle
                ><CardDescription>{{
                  t('dashboard.team.description')
                }}</CardDescription></CardHeader
              >
              <CardContent class="space-y-5">
                <div
                  :data-testid="`vue-orbit-dashboard-team-${item.id}`"
                  v-for="(item, index) in departments"
                  :key="item.id"
                  class="space-y-2"
                >
                  <div class="flex items-center justify-between gap-2 text-sm">
                    <span>{{ t(`dashboard.departments.${item.id}`) }}</span
                    ><span class="font-semibold tabular-nums">{{ number(item.employees) }}</span>
                  </div>
                  <Progress
                    :model-value="
                      revealed || reducedMotion
                        ? totals.employees
                          ? (item.employees / totals.employees) * 100
                          : 0
                        : 0
                    "
                    :aria-label="t(`dashboard.departments.${item.id}`)"
                    :style="{
                      '--team-delay': reducedMotion || !revealed ? '0ms' : `${70 + index * 55}ms`,
                    }"
                    :class="[
                      'h-1.5',
                      reducedMotion
                        ? '[&_[data-slot=progress-indicator]]:duration-0'
                        : '[&_[data-slot=progress-indicator]]:duration-700 [&_[data-slot=progress-indicator]]:ease-[cubic-bezier(0.22,1,0.36,1)] [&_[data-slot=progress-indicator]]:[transition-delay:var(--team-delay)]',
                    ]"
                  />
                </div>
                <p class="border-t pt-4 text-xs leading-5 text-muted-foreground">
                  {{ t('dashboard.team.total', { count: totals.employees }) }}
                </p>
              </CardContent>
            </Card>
          </template>
        </DemoReveal>
        <DemoReveal
          region="jobs"
          :order="9"
          :title="t('dashboard.jobs.title')"
          kind="list"
          class="lg:col-span-2"
        >
          <Card class="h-full">
            <CardHeader
              ><CardTitle><h2>{{ t('dashboard.jobs.title') }}</h2></CardTitle
              ><CardDescription>{{ t('dashboard.jobs.description') }}</CardDescription></CardHeader
            >
            <CardContent class="grid gap-3 sm:grid-cols-2">
              <p
                data-testid="vue-orbit-dashboard-jobs-empty"
                v-if="!activeJobs.length"
                class="text-sm text-muted-foreground"
              >
                {{ t('dashboard.jobs.empty') }}
              </p>
              <article
                v-for="job in activeJobs"
                :key="job.id"
                :data-testid="`vue-orbit-dashboard-job-${testKey(job.id)}`"
                class="space-y-3 rounded-xl border p-4"
              >
                <div class="flex items-start justify-between gap-2">
                  <h3 class="text-sm font-semibold">{{ t(`dashboard.roles.${job.role}`) }}</h3>
                  <HugeiconsIcon
                    :icon="Briefcase01Icon"
                    class="size-4 shrink-0 text-muted-foreground"
                    aria-hidden="true"
                  />
                </div>
                <div class="flex flex-wrap gap-1.5">
                  <Badge variant="secondary" class="font-normal">{{
                    t(`dashboard.departments.${job.department}`)
                  }}</Badge
                  ><Badge variant="outline" class="font-normal">{{
                    t(`dashboard.models.${job.model}`)
                  }}</Badge>
                </div>
                <p class="text-xs text-muted-foreground">
                  {{
                    t('dashboard.jobs.stats', {
                      openings: t('dashboard.jobs.positions', { count: job.openings }),
                      applicants: t('dashboard.jobs.applications', { count: job.applicants }),
                    })
                  }}
                </p>
              </article>
            </CardContent>
          </Card>
        </DemoReveal>
      </div>

      <div class="grid items-start gap-5 lg:grid-cols-2">
        <DemoReveal region="agenda" :order="10" :title="t('dashboard.agenda.title')" kind="list">
          <Card>
            <CardHeader
              ><CardTitle
                ><h2 data-testid="vue-orbit-dashboard-agenda-title">
                  {{ t('dashboard.agenda.title') }}
                </h2></CardTitle
              ><CardDescription>{{
                t('dashboard.agenda.description')
              }}</CardDescription></CardHeader
            >
            <CardContent class="space-y-4">
              <p
                data-testid="vue-orbit-dashboard-agenda-empty"
                v-if="!interviews.length"
                class="text-sm text-muted-foreground"
              >
                {{ t('dashboard.agenda.empty') }}
              </p>
              <article
                v-for="interview in interviews"
                :key="interview.id"
                :data-testid="`vue-orbit-dashboard-interview-${testKey(interview.id)}`"
                class="flex gap-3 rounded-xl border p-3"
              >
                <span
                  class="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-xs font-semibold"
                  >{{ initials(interviewCandidateName(interview.candidateId)) }}</span
                >
                <div class="min-w-0 flex-1 space-y-1">
                  <h3 class="text-sm font-semibold">
                    {{ interviewCandidateName(interview.candidateId) }}
                  </h3>
                  <p class="text-xs text-muted-foreground">
                    {{ t(`dashboard.agenda.${interview.kind}`) }} · {{ interview.interviewer }}
                  </p>
                  <p class="text-xs font-medium">{{ formatDate(interview.at, locale, true) }}</p>
                </div>
                <Badge variant="secondary" class="h-fit font-normal">{{
                  t('dashboard.agenda.scheduled')
                }}</Badge>
              </article>
            </CardContent>
          </Card>
        </DemoReveal>
        <DemoReveal
          region="onboarding"
          :order="11"
          :title="t('dashboard.onboarding.title')"
          kind="list"
        >
          <Card>
            <CardHeader
              ><CardTitle
                ><h2 data-testid="vue-orbit-dashboard-onboarding-title">
                  {{ t('dashboard.onboarding.title') }}
                </h2></CardTitle
              ><CardDescription>{{
                t('dashboard.onboarding.description')
              }}</CardDescription></CardHeader
            >
            <CardContent
              ><OnboardingList test-scope="dashboard" :people="onboarding"
            /></CardContent>
          </Card>
        </DemoReveal>
      </div>
    </div>

    <details class="rounded-2xl border bg-muted/20 p-5">
      <summary
        data-testid="vue-orbit-dashboard-guide-toggle"
        class="cursor-pointer text-sm font-medium"
      >
        {{ t('dashboard.guide') }}
      </summary>
      <div class="max-w-3xl space-y-3 pt-4 text-sm leading-7 text-muted-foreground">
        <p>{{ t('demo.definition') }}</p>
        <p>{{ t('demo.shared') }}</p>
        <ol class="list-decimal space-y-2 pl-5">
          <li v-for="step in ['scope', 'route', 'layers', 'quality']" :key="step">
            {{ t(`demo.create.${step}`) }}
          </li>
        </ol>
        <p>{{ t('demo.docs') }}</p>
      </div>
    </details>
  </div>
</template>
