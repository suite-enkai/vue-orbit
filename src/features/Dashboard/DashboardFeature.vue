<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { motion } from 'motion-v'
import { useI18n } from 'vue-i18n'
import { HugeiconsIcon } from '@hugeicons/vue'
import {
  DashboardSquare01Icon,
  UserGroupIcon,
  Briefcase01Icon,
  Calendar03Icon,
  Analytics01Icon,
  WorkflowSquare01Icon,
  Settings01Icon,
  Search01Icon,
  ArrowUpRight01Icon,
  ArrowDownRight01Icon,
  HelpCircleIcon,
  ChartLineData01Icon,
} from '@hugeicons/core-free-icons'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/shared/ui/select'
import { Badge } from '@/shared/ui/badge'
import { Card, CardHeader, CardTitle, CardContent } from '@/shared/ui/card'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/shared/ui/tabs'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/shared/ui/dialog'
import DashboardRevenueChart from './components/DashboardRevenueChart.vue'
import DashboardRetentionChart from './components/DashboardRetentionChart.vue'
import {
  periods,
  contacts,
  deals,
  leadViews,
  groups,
  groupColors,
  detailRows,
  type DetailPanel,
} from './data/fixtures'
const { t, locale } = useI18n()
const { entrance } = useAppMotion()
const period = ref<'month' | 'week'>('month')
const stats = computed(() => periods[period.value])
const search = ref('')
const filtered = computed(() =>
  contacts.filter((item) =>
    `${item.name} ${item.company}`.toLowerCase().includes(search.value.trim().toLowerCase()),
  ),
)
const showTarget = ref(false)
const panel = ref<DetailPanel>('contacts')
const dialogOpen = ref(false)
const overview = useTemplateRef<HTMLElement>('overview')
const retentionRegion = useTemplateRef<HTMLElement>('retentionRegion')
const activeNav = ref('overview')
const navItems = [
  { id: 'overview', icon: DashboardSquare01Icon },
  { id: 'contacts', icon: UserGroupIcon },
  { id: 'deals', icon: Briefcase01Icon },
  { id: 'calendar', icon: Calendar03Icon },
  { id: 'analytics', icon: Analytics01Icon },
  { id: 'workflows', icon: WorkflowSquare01Icon },
] as const
const percentage = (value: number) =>
  new Intl.NumberFormat(locale.value, { style: 'percent', maximumFractionDigits: 1 }).format(
    value / 100,
  )
const money = (value: number) =>
  new Intl.NumberFormat(locale.value, {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(value)
let opener: HTMLElement
function openPanel(value: DetailPanel, event: MouseEvent) {
  opener = event.currentTarget as HTMLElement
  panel.value = value
  dialogOpen.value = true
}
function restoreFocus(event: Event) {
  event.preventDefault()
  activeNav.value = 'overview'
  opener.focus({ preventScroll: true })
}
function navigate(id: (typeof navItems)[number]['id'], event: MouseEvent) {
  activeNav.value = id
  if (id === 'overview') overview.value!.focus()
  else if (id === 'analytics') retentionRegion.value!.focus()
  else openPanel(id, event)
}
const detailItems = computed(() => {
  if (panel.value === 'contacts')
    return contacts.map((item) => ({ id: item.id, title: item.name, body: item.company }))
  if (panel.value === 'deals')
    return deals.map((item) => ({ id: item.id, title: item.name, body: money(item.amount) }))
  return detailRows[panel.value].map((id) => ({
    id,
    title: t(`crm.details.${panel.value}.${id}.title`),
    body: t(`crm.details.${panel.value}.${id}.body`),
  }))
})
</script>

<template>
  <motion.section
    v-bind="entrance"
    data-testid="vue-orbit-crm-page"
    class="grid min-w-0 overflow-hidden rounded-3xl border bg-muted/20 text-foreground lg:grid-cols-[200px_minmax(0,1fr)]"
  >
    <aside class="flex min-w-0 flex-col gap-5 border-b bg-background p-4 lg:border-r lg:border-b-0">
      <div class="flex items-center justify-between gap-2 px-2 py-1">
        <span class="flex items-center gap-2 text-sm font-bold"
          ><HugeiconsIcon
            :icon="ChartLineData01Icon"
            class="size-6 text-primary"
            aria-hidden="true"
          />Orbit CRM</span
        ><Badge variant="secondary" class="text-[9px]">{{ t('crm.demo') }}</Badge>
      </div>
      <div class="relative">
        <HugeiconsIcon
          :icon="Search01Icon"
          class="absolute top-2.5 left-3 size-3.5 text-muted-foreground"
          aria-hidden="true"
        /><Input
          v-model="search"
          data-testid="vue-orbit-crm-search"
          :aria-label="t('crm.search')"
          :placeholder="t('crm.search')"
          class="h-9 rounded-xl pl-9 text-xs"
        />
      </div>
      <nav :aria-label="t('crm.navigation')" class="space-y-2">
        <p class="px-2 text-[10px] font-medium text-muted-foreground">{{ t('crm.platform') }}</p>
        <div class="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
          <button
            v-for="item in navItems"
            :key="item.id"
            :data-testid="`vue-orbit-crm-nav-${item.id}`"
            :aria-pressed="activeNav === item.id"
            class="flex items-center gap-2 rounded-xl px-2.5 py-2.5 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:outline-ring"
            :class="
              activeNav === item.id
                ? 'bg-primary/10 font-semibold text-primary'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            "
            @click="navigate(item.id, $event)"
          >
            <HugeiconsIcon :icon="item.icon" class="size-4 shrink-0" aria-hidden="true" />{{
              t(`crm.nav.${item.id}`)
            }}
          </button>
        </div>
      </nav>
      <div class="space-y-2">
        <p class="px-2 text-[10px] font-medium text-muted-foreground">{{ t('crm.system') }}</p>
        <Button
          data-testid="vue-orbit-crm-settings"
          variant="ghost"
          class="w-full justify-start rounded-xl text-xs text-muted-foreground"
          @click="openPanel('settings', $event)"
          ><HugeiconsIcon :icon="Settings01Icon" aria-hidden="true" />{{
            t('crm.settings')
          }}</Button
        >
      </div>
      <div class="mt-auto hidden space-y-4 pt-10 lg:block">
        <div class="space-y-3 rounded-2xl bg-muted/65 p-3">
          <p class="text-[10px] text-muted-foreground">{{ t('crm.whatsNew') }}</p>
          <p class="text-xs">{{ t('crm.newsPipeline') }}</p>
          <p class="text-xs">{{ t('crm.newsSync') }}</p>
          <button
            data-testid="vue-orbit-crm-news"
            class="text-[10px] font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            @click="openPanel('news', $event)"
          >
            {{ t('crm.allNews') }} ↗
          </button>
        </div>
        <Button
          data-testid="vue-orbit-crm-help"
          variant="ghost"
          class="w-full justify-start text-xs text-muted-foreground"
          @click="openPanel('help', $event)"
          ><HugeiconsIcon :icon="HelpCircleIcon" aria-hidden="true" />{{ t('crm.help') }}</Button
        >
      </div>
      <Button
        data-testid="vue-orbit-crm-customize"
        variant="outline"
        class="justify-start rounded-xl text-xs"
        @click="openPanel('settings', $event)"
        ><HugeiconsIcon :icon="Settings01Icon" aria-hidden="true" />{{ t('crm.customize') }}</Button
      >
    </aside>

    <div class="min-w-0 space-y-5 p-4 sm:p-5">
      <header class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1
            ref="overview"
            tabindex="-1"
            data-testid="vue-orbit-crm-title"
            class="rounded-md text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-ring"
          >
            Dashboard
          </h1>
          <p class="mt-1 text-xs text-muted-foreground">{{ t('crm.subtitle') }}</p>
        </div>
        <Select v-model="period">
          <SelectTrigger
            data-testid="vue-orbit-crm-period"
            :aria-label="t('crm.period')"
            class="text-xs"
            ><SelectValue
          /></SelectTrigger>
          <SelectContent data-testid="vue-orbit-crm-period-menu" :aria-label="t('crm.period')">
            <SelectItem
              v-for="value in ['month', 'week']"
              :key="value"
              :value="value"
              :data-testid="`vue-orbit-crm-period-option-${value}`"
              >{{ t(`crm.periods.${value}`) }}</SelectItem
            >
          </SelectContent>
        </Select>
      </header>
      <div class="grid gap-3 sm:grid-cols-3">
        <Card data-testid="vue-orbit-crm-metric-leads" class="gap-4 rounded-2xl"
          ><CardHeader class="flex items-center justify-between gap-2"
            ><h2 class="text-xs text-muted-foreground">{{ t('crm.metrics.leads') }}</h2>
            <span class="flex items-center text-[10px] text-primary"
              ><HugeiconsIcon :icon="ArrowUpRight01Icon" class="size-3" aria-hidden="true" />{{
                percentage(8)
              }}</span
            ></CardHeader
          ><CardContent
            ><p class="text-3xl font-semibold tracking-tight">
              {{ stats.leads }}
              <span class="text-[10px] font-medium text-primary"
                >+24 <span class="text-muted-foreground">{{ t('crm.lastWeek') }}</span></span
              >
            </p></CardContent
          ></Card
        >
        <Card data-testid="vue-orbit-crm-metric-conversion" class="gap-4 rounded-2xl"
          ><CardHeader class="flex items-center justify-between gap-2"
            ><h2 class="text-xs text-muted-foreground">{{ t('crm.metrics.conversion') }}</h2>
            <span class="flex items-center text-[10px] text-primary"
              ><HugeiconsIcon :icon="ArrowUpRight01Icon" class="size-3" aria-hidden="true" />{{
                percentage(2)
              }}</span
            ></CardHeader
          ><CardContent
            ><p class="text-3xl font-semibold tracking-tight">
              {{ stats.conversion }}%
              <span class="text-[10px] font-medium text-primary"
                >+8 <span class="text-muted-foreground">{{ t('crm.lastWeek') }}</span></span
              >
            </p></CardContent
          ></Card
        >
        <Card data-testid="vue-orbit-crm-metric-cycle" class="gap-4 rounded-2xl"
          ><CardHeader class="flex items-center justify-between gap-2"
            ><h2 class="text-xs text-muted-foreground">{{ t('crm.metrics.cycle') }}</h2>
            <span class="flex items-center text-[10px] text-destructive"
              ><HugeiconsIcon :icon="ArrowDownRight01Icon" class="size-3" aria-hidden="true" />{{
                percentage(4)
              }}</span
            ></CardHeader
          ><CardContent
            ><p class="text-3xl font-semibold tracking-tight">
              {{ stats.cycle }}<span class="ml-1 text-lg">{{ t('crm.days') }}</span
              ><span class="ml-2 text-[10px] font-medium text-primary">−1 {{ t('crm.days') }}</span>
            </p></CardContent
          ></Card
        >
      </div>
      <Card class="gap-5 rounded-2xl"
        ><CardHeader class="flex flex-wrap items-center justify-between gap-3"
          ><div>
            <h2 class="text-xs text-muted-foreground">{{ t('crm.revenue.title') }}</h2>
            <p
              data-testid="vue-orbit-crm-revenue-total"
              class="mt-1 text-2xl font-semibold tracking-tight tabular-nums"
            >
              {{ money(stats.revenue) }}
            </p>
          </div>
          <p class="flex items-center gap-1 text-[10px] text-muted-foreground">
            <HugeiconsIcon
              :icon="ArrowUpRight01Icon"
              class="size-3 text-primary"
              aria-hidden="true"
            /><span class="text-primary">{{ percentage(7.5) }}</span>{{ t('crm.lastMonth') }}
          </p></CardHeader
        ><CardContent
          ><DashboardRevenueChart
            :key="period"
            test-scope="overview"
            :points="stats.points"
            :show-target="showTarget" /></CardContent
      ></Card>
      <div class="grid items-start gap-4 xl:grid-cols-2">
        <Card class="min-w-0 gap-5 rounded-2xl"
          ><CardHeader
            ><CardTitle><h2 class="text-sm">{{ t('crm.leadsTitle') }}</h2></CardTitle></CardHeader
          ><CardContent class="space-y-6">
            <Tabs default-value="status" class="space-y-4"
              ><TabsList
                :aria-label="t('crm.leadsTitle')"
                class="grid w-full grid-cols-3 rounded-xl"
                ><TabsTrigger
                  v-for="view in leadViews"
                  :key="view"
                  :value="view"
                  :data-testid="`vue-orbit-crm-lead-tab-${view}`"
                  class="min-w-0 rounded-lg px-1 text-[10px]"
                  >{{ t(`crm.views.${view}`) }}</TabsTrigger
                ></TabsList
              ><TabsContent
                v-for="view in leadViews"
                :key="view"
                :value="view"
                :data-testid="`vue-orbit-crm-lead-panel-${view}`"
                class="space-y-4"
                ><div class="flex h-1.5 gap-1 overflow-hidden rounded-full" aria-hidden="true">
                  <span
                    v-for="(group, index) in groups[view]"
                    :key="group.id"
                    :class="groupColors[index]"
                    class="rounded-full"
                    :style="{ width: `${(group.count / 129) * 100}%` }"
                  ></span>
                </div>
                <div class="grid grid-cols-2 gap-2">
                  <article
                    v-for="(group, index) in groups[view]"
                    :key="group.id"
                    :data-testid="`vue-orbit-crm-group-${view}-${group.id}`"
                    class="space-y-2 rounded-xl border p-3"
                  >
                    <span :class="groupColors[index]" class="block h-1 w-7 rounded-full"></span>
                    <h3 class="text-[10px] text-muted-foreground">
                      {{ t(`crm.groups.${group.id}`) }}
                    </h3>
                    <p class="text-xl font-semibold tabular-nums">
                      {{ group.count }}
                      <span class="text-[10px] font-normal text-muted-foreground">leads</span>
                    </p>
                  </article>
                </div></TabsContent
              ></Tabs
            >
            <div class="space-y-3 border-t pt-4">
              <div class="flex items-center justify-between gap-2">
                <h3 class="text-xs font-medium">{{ t('crm.recentContacts') }}</h3>
                <span
                  data-testid="vue-orbit-crm-contact-count"
                  role="status"
                  class="text-[10px] text-muted-foreground"
                  >{{ t('crm.results', { count: filtered.length }) }}</span
                >
              </div>
              <p
                v-if="!filtered.length"
                data-testid="vue-orbit-crm-contacts-empty"
                role="status"
                class="py-5 text-center text-xs text-muted-foreground"
              >
                {{ t('crm.empty') }}
              </p>
              <ul v-else class="space-y-3">
                <li
                  v-for="contact in filtered"
                  :key="contact.id"
                  :data-testid="`vue-orbit-crm-contact-${contact.id}`"
                  class="flex items-center gap-2"
                >
                  <span
                    class="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-[10px] font-semibold"
                    >{{ contact.initials }}</span
                  >
                  <div class="min-w-0 flex-1">
                    <p class="truncate text-xs font-medium">{{ contact.name }}</p>
                    <p class="truncate text-[10px] text-muted-foreground">{{ contact.company }}</p>
                  </div>
                  <Badge variant="secondary" class="max-w-28 truncate text-[9px]">{{
                    t(`crm.groups.${contact.stage}`)
                  }}</Badge>
                </li>
              </ul>
              <Button
                v-if="search"
                data-testid="vue-orbit-crm-search-clear"
                variant="ghost"
                size="xs"
                class="w-full"
                @click="search = ''"
                >{{ t('crm.clear') }}</Button
              >
            </div>
          </CardContent></Card
        >
        <div
          ref="retentionRegion"
          tabindex="-1"
          data-testid="vue-orbit-crm-retention-region"
          class="rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <Card class="gap-5 rounded-2xl"
            ><CardHeader
              ><CardTitle
                ><h2 class="text-sm">{{ t('crm.retention.title') }}</h2></CardTitle
              ></CardHeader
            ><CardContent class="space-y-5"
              ><p class="text-3xl font-semibold tracking-tight">
                95%
                <span class="text-[10px] font-medium text-primary"
                  >+12% <span class="text-muted-foreground">{{ t('crm.lastMonth') }}</span></span
                >
              </p>
              <DashboardRetentionChart test-scope="overview" />
              <p class="border-t pt-4 text-[10px] leading-5 text-muted-foreground">
                {{ t('crm.retention.hint') }}
              </p></CardContent
            ></Card
          >
        </div>
      </div>
      <p class="text-[10px] text-muted-foreground">{{ t('crm.disclaimer') }}</p>
    </div>
    <Dialog v-model:open="dialogOpen"
      ><DialogContent
        data-testid="vue-orbit-crm-dialog"
        close-test-id="vue-orbit-crm-dialog-close"
        @close-auto-focus="restoreFocus"
        ><DialogHeader
          ><DialogTitle>{{ t(`crm.panels.${panel}`) }}</DialogTitle
          ><DialogDescription>{{ t('crm.panelDescription') }}</DialogDescription></DialogHeader
        ><label
          v-if="panel === 'settings'"
          class="flex items-center justify-between gap-3 rounded-xl border p-3 text-sm"
          >{{ t('crm.target')
          }}<input
            v-model="showTarget"
            data-testid="vue-orbit-crm-show-target"
            type="checkbox"
            class="size-4 accent-primary"
        /></label>
        <ul v-else class="space-y-3">
          <li
            v-for="item in detailItems"
            :key="item.id"
            :data-testid="`vue-orbit-crm-detail-${panel}-${item.id}`"
            class="space-y-1 rounded-xl border p-3"
          >
            <p class="text-sm font-medium">{{ item.title }}</p>
            <p class="text-xs leading-5 text-muted-foreground">{{ item.body }}</p>
          </li>
        </ul></DialogContent
      ></Dialog
    >
  </motion.section>
</template>
