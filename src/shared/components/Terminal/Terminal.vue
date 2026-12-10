<script setup lang="ts">
import { ref, watch, onScopeDispose } from 'vue'
import { useTimeoutFn } from '@vueuse/core'
import { useI18n } from 'vue-i18n'
import { HugeiconsIcon } from '@hugeicons/vue'
import { Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Button } from '@/shared/ui/button'

const props = defineProps<{ code: string; testScope: string; title?: string }>()
const { t } = useI18n()
const state = ref<'idle' | 'pending' | 'copied' | 'error'>('idle')
let request = 0
const { start, stop } = useTimeoutFn(
  () => {
    state.value = 'idle'
  },
  2500,
  { immediate: false },
)
watch(
  () => [props.code, props.testScope],
  () => {
    request++
    stop()
    state.value = 'idle'
  },
)
onScopeDispose(() => {
  request++
})

async function copy() {
  if (state.value === 'pending') return
  const current = ++request
  stop()
  state.value = 'pending'
  try {
    await navigator.clipboard.writeText(props.code)
    if (current !== request) return
    state.value = 'copied'
    start()
  } catch {
    if (current === request) state.value = 'error'
  }
}
</script>

<template>
  <div
    :data-testid="`vue-orbit-terminal-${testScope}`"
    class="min-w-0 overflow-hidden rounded-xl border bg-muted/40"
  >
    <div class="flex items-center justify-between gap-3 border-b px-4 py-2">
      <span class="min-w-0 truncate text-xs font-medium text-muted-foreground"
        ><span aria-hidden="true" class="mr-2 font-mono">&gt;_</span>{{ title ?? 'Terminal' }}</span
      >
      <Button
        :data-testid="`vue-orbit-terminal-${testScope}-copy`"
        type="button"
        variant="ghost"
        size="sm"
        class="h-8 shrink-0 gap-2 text-xs"
        :disabled="state === 'pending'"
        :aria-label="t('terminal.copyLabel', { title: title ?? 'Terminal' })"
        @click="copy"
      >
        <HugeiconsIcon
          :icon="state === 'copied' ? Tick02Icon : Copy01Icon"
          class="size-4"
          aria-hidden="true"
        />
        {{
          t(`terminal.${state === 'copied' ? 'copied' : state === 'pending' ? 'copying' : 'copy'}`)
        }}
      </Button>
    </div>
    <pre
      :data-testid="`vue-orbit-terminal-${testScope}-content`"
      tabindex="0"
      :aria-label="title ?? 'Terminal'"
      dir="ltr"
      class="overflow-x-auto p-4 text-xs leading-6 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring"
    ><code>{{ code }}</code></pre>
    <p
      :data-testid="`vue-orbit-terminal-${testScope}-status`"
      role="status"
      aria-live="polite"
      aria-atomic="true"
      class="min-h-7 px-4 pb-2 text-xs"
      :class="state === 'error' ? 'text-destructive' : 'text-emerald-700 dark:text-emerald-400'"
    >
      {{
        state === 'copied' ? t('terminal.success') : state === 'error' ? t('terminal.error') : ''
      }}
    </p>
  </div>
</template>
