<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { testKey } from '@/shared/helpers/testKey'
import { useI18n } from 'vue-i18n'
import { HugeiconsIcon } from '@hugeicons/vue'
import { Search01Icon, ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Badge } from '@/shared/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/shared/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu'
import { CandidateStageSchema, type Candidate, type Job } from '../schemas/dashboard'
import { formatDate, initials } from '../composables/formatters'

const props = defineProps<{ testScope: string; candidates: Candidate[]; jobs: Job[] }>()
const { t, locale } = useI18n()
const search = ref('')
const stage = ref('all')
const page = ref(1)
const selected = ref<Candidate>()
const profileTrigger = ref<HTMLButtonElement>()
function openProfile(candidate: Candidate, event: MouseEvent) {
  profileTrigger.value = event.currentTarget as HTMLButtonElement
  selected.value = candidate
}
function restoreProfileFocus(event: Event) {
  event.preventDefault()
  profileTrigger.value?.focus()
}
const pageSize = 5
const role = (candidate: Candidate) => props.jobs.find((job) => job.id === candidate.jobId)?.role
const filtered = computed(() =>
  props.candidates.filter((candidate) => {
    const text = `${candidate.name} ${t(`dashboard.roles.${role(candidate)}`)}`.toLocaleLowerCase(
      locale.value,
    )
    return (
      text.includes(search.value.trim().toLocaleLowerCase(locale.value)) &&
      (stage.value === 'all' || candidate.stage === stage.value)
    )
  }),
)
const pageCount = computed(() => Math.max(1, Math.ceil(filtered.value.length / pageSize)))
const rows = computed(() =>
  filtered.value.slice((page.value - 1) * pageSize, page.value * pageSize),
)
watch([search, stage, () => props.candidates], () => {
  page.value = 1
  selected.value = undefined
})
const stageClasses = {
  screening: 'bg-muted text-muted-foreground',
  interview: 'bg-primary/10 text-primary-700',
  offer: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  hired: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
}
</script>

<template>
  <div :data-testid="`vue-orbit-candidates-${testScope}-root`" class="min-w-0">
    <div class="flex flex-col gap-3 px-5 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full sm:max-w-72">
        <HugeiconsIcon
          :icon="Search01Icon"
          class="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          :data-testid="`vue-orbit-candidates-${testScope}-search`"
          :model-value="search"
          :placeholder="t('dashboard.candidates.search')"
          :aria-label="t('dashboard.candidates.search')"
          class="pl-9"
          @update:model-value="search = String($event)"
        />
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger as-child
          ><Button
            :data-testid="`vue-orbit-candidates-${testScope}-stage-trigger`"
            variant="outline"
            size="sm"
            :aria-label="t('dashboard.candidates.filter')"
            >{{
              stage === 'all' ? t('dashboard.candidates.allStages') : t(`dashboard.stages.${stage}`)
            }}</Button
          ></DropdownMenuTrigger
        >
        <DropdownMenuContent
          :data-testid="`vue-orbit-candidates-${testScope}-stage-menu`"
          align="end"
          class="w-48"
        >
          <DropdownMenuRadioGroup v-model="stage" :aria-label="t('dashboard.candidates.filter')">
            <DropdownMenuRadioItem
              :data-testid="`vue-orbit-candidates-${testScope}-stage-all`"
              value="all"
              >{{ t('dashboard.candidates.allStages') }}</DropdownMenuRadioItem
            >
            <DropdownMenuRadioItem
              v-for="value in CandidateStageSchema.options"
              :key="value"
              :data-testid="`vue-orbit-candidates-${testScope}-stage-${value}`"
              :value="value"
              >{{ t(`dashboard.stages.${value}`) }}</DropdownMenuRadioItem
            >
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
    <Table>
      <TableHeader
        ><TableRow class="bg-muted/40 hover:bg-muted/40">
          <TableHead class="pl-5">{{ t('dashboard.candidates.name') }}</TableHead>
          <TableHead>{{ t('dashboard.candidates.role') }}</TableHead>
          <TableHead>{{ t('dashboard.candidates.stage') }}</TableHead>
          <TableHead>{{ t('dashboard.candidates.score') }}</TableHead>
          <TableHead class="pr-5"
            ><span class="sr-only">{{ t('dashboard.candidates.actions') }}</span></TableHead
          >
        </TableRow></TableHeader
      >
      <TableBody>
        <TableRow :data-testid="`vue-orbit-candidates-${testScope}-empty`" v-if="!rows.length"
          ><TableCell :colspan="5" class="h-28 text-center text-muted-foreground">{{
            t('dashboard.candidates.empty')
          }}</TableCell></TableRow
        >
        <TableRow
          :data-testid="`vue-orbit-candidates-${testScope}-row-${testKey(candidate.id)}`"
          v-for="candidate in rows"
          :key="candidate.id"
        >
          <TableCell class="py-4 pl-5"
            ><div class="flex items-center gap-3">
              <span
                class="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold"
                >{{ initials(candidate.name) }}</span
              ><span class="font-medium">{{ candidate.name }}</span>
            </div></TableCell
          >
          <TableCell class="text-muted-foreground">{{
            t(`dashboard.roles.${role(candidate)}`)
          }}</TableCell>
          <TableCell
            ><Badge variant="secondary" :class="stageClasses[candidate.stage]">{{
              t(`dashboard.stages.${candidate.stage}`)
            }}</Badge></TableCell
          >
          <TableCell
            ><span class="font-semibold tabular-nums"
              >{{ candidate.score
              }}<span class="ml-0.5 text-xs font-normal text-muted-foreground">/100</span></span
            ></TableCell
          >
          <TableCell class="pr-5 text-right"
            ><Button
              variant="ghost"
              size="sm"
              :aria-label="t('dashboard.candidates.viewLabel', { name: candidate.name })"
              :data-testid="`vue-orbit-candidates-${testScope}-profile-open-${testKey(candidate.id)}`"
              @click="openProfile(candidate, $event)"
              >{{ t('dashboard.candidates.view') }}</Button
            ></TableCell
          >
        </TableRow>
      </TableBody>
    </Table>
    <div class="flex flex-wrap items-center justify-between gap-3 border-t px-5 pt-4">
      <p
        :data-testid="`vue-orbit-candidates-${testScope}-results`"
        class="text-xs text-muted-foreground"
        role="status"
      >
        {{ t('dashboard.candidates.results', { count: filtered.length, page, pages: pageCount }) }}
      </p>
      <div class="flex gap-2">
        <Button
          variant="outline"
          size="icon-sm"
          :disabled="page === 1"
          :aria-label="t('dashboard.candidates.previous')"
          :data-testid="`vue-orbit-candidates-${testScope}-previous`"
          @click="page--"
          ><HugeiconsIcon :icon="ArrowLeft01Icon" aria-hidden="true"
        /></Button>
        <Button
          variant="outline"
          size="icon-sm"
          :disabled="page >= pageCount"
          :aria-label="t('dashboard.candidates.next')"
          :data-testid="`vue-orbit-candidates-${testScope}-next`"
          @click="page++"
          ><HugeiconsIcon :icon="ArrowRight01Icon" aria-hidden="true"
        /></Button>
      </div>
    </div>
    <Dialog :open="Boolean(selected)" @update:open="!$event && (selected = undefined)">
      <DialogContent
        :data-testid="`vue-orbit-candidates-${testScope}-profile-${testKey(selected.id)}`"
        :close-test-id="`vue-orbit-candidates-${testScope}-profile-dismiss-${testKey(selected.id)}`"
        v-if="selected"
        class="sm:max-w-md"
        @close-auto-focus="restoreProfileFocus"
      >
        <DialogHeader
          ><DialogTitle>{{ selected.name }}</DialogTitle
          ><DialogDescription>{{
            t('dashboard.candidates.mockProfile')
          }}</DialogDescription></DialogHeader
        >
        <dl class="grid grid-cols-2 gap-x-6 gap-y-4 py-3 text-sm">
          <div class="col-span-2">
            <dt class="text-muted-foreground">{{ t('dashboard.candidates.email') }}</dt>
            <dd class="mt-1 break-all font-medium">{{ selected.email }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">{{ t('dashboard.candidates.role') }}</dt>
            <dd class="mt-1 font-medium">{{ t(`dashboard.roles.${role(selected)}`) }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">{{ t('dashboard.candidates.stage') }}</dt>
            <dd class="mt-1 font-medium">{{ t(`dashboard.stages.${selected.stage}`) }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">{{ t('dashboard.candidates.applied') }}</dt>
            <dd class="mt-1 font-medium">{{ formatDate(selected.appliedAt, locale) }}</dd>
          </div>
          <div>
            <dt class="text-muted-foreground">{{ t('dashboard.candidates.score') }}</dt>
            <dd class="mt-1 font-medium">{{ selected.score }}/100</dd>
          </div>
        </dl>
        <DialogFooter
          ><DialogClose as-child
            ><Button
              :data-testid="`vue-orbit-candidates-${testScope}-profile-close-${testKey(selected.id)}`"
              variant="outline"
              >{{ t('dashboard.candidates.close') }}</Button
            ></DialogClose
          ></DialogFooter
        >
      </DialogContent>
    </Dialog>
  </div>
</template>
