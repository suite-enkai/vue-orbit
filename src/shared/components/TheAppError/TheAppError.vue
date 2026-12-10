<!-- src/shared-ui/components/AppError.vue -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { Button } from '@/shared/ui/button'
import { Alert, AlertTitle, AlertDescription } from '@/shared/ui/alert'

type Variant = 'card' | 'banner' | 'inline'

const props = withDefaults(
  defineProps<{
    testScope: string
    title?: string
    /** Mensagem(s) explícitas; se ausente, tentamos extrair de `error` */
    message?: string | string[]
    /** Qualquer erro (Error, ZodError, Axios-like, string, etc.) */
    error?: unknown
    /** Texto adicional mostrado em <details> (fallback: stack/JSON do erro) */
    details?: string | null
    /** Exibe ícone de erro */
    showIcon?: boolean
    /** Modo compacto (reduz paddings/tamanhos) */
    compact?: boolean
    /** Mostra botão de retry e emite 'retry' no clique */
    showRetry?: boolean
    retryLabel?: string
    /** Mostra botão para copiar detalhes */
    showCopy?: boolean
    copyLabel?: string
    /** Exibe botão de fechar e emite 'close' */
    dismissible?: boolean
    /** card | banner | inline */
    variant?: Variant
  }>(),
  {
    title: 'Ocorreu um erro',
    message: undefined,
    error: undefined,
    details: null,
    showIcon: true,
    compact: false,
    showRetry: false,
    retryLabel: 'Tentar novamente',
    showCopy: true,
    copyLabel: 'Copiar detalhes',
    dismissible: false,
    variant: 'card',
  },
)

const emit = defineEmits<{
  (e: 'retry'): void
  (e: 'close'): void
  (e: 'copied'): void
}>()

/**
 * Normaliza mensagens a partir de props.message ou do objeto de erro.
 * - ZodError: issues[].path/message
 * - Axios-like: response.data.message || message
 * - Error comum: message
 * - string/plain: string
 */
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function normalizeMessages(): string[] {
  if (Array.isArray(props.message)) return props.message.filter(Boolean)
  if (typeof props.message === 'string' && props.message.trim()) return [props.message.trim()]

  const err = props.error

  // ZodError shape detection: { issues: [{ path?: (string|number)[], message: string }] }
  if (isRecord(err) && Array.isArray(err.issues)) {
    const msgs = err.issues
      .map((i: unknown) => {
        if (!isRecord(i)) return ''
        const path = Array.isArray(i.path) && i.path.length ? String(i.path.join('.')) : ''
        const msg = typeof i.message === 'string' ? i.message : ''
        return path ? `${path}: ${msg}` : msg
      })
      .filter(Boolean)
    if (msgs.length) return msgs
  }

  // Axios-like
  const response = isRecord(err) ? err.response : undefined
  const data = isRecord(response) ? response.data : undefined
  const axiosMsg = isRecord(data) ? (data.message ?? data.error ?? data.detail) : undefined
  if (typeof axiosMsg === 'string' && axiosMsg.trim()) return [axiosMsg.trim()]

  // Error comum
  if (isRecord(err) && typeof err.message === 'string' && err.message.trim())
    return [err.message.trim()]

  // String direta
  if (typeof err === 'string' && err.trim()) return [err.trim()]

  // Fallback genérico
  return ['Algo inesperado aconteceu.']
}

const messages = computed(normalizeMessages)

/** Prioridade: props.details > nome/mensagem e stack > JSON. */
const detailsText = computed(() => {
  if (typeof props.details === 'string') return props.details
  const err = props.error
  if (isRecord(err) && typeof err.stack === 'string') {
    const name = typeof err.name === 'string' ? err.name : 'Error'
    const message = typeof err.message === 'string' ? err.message : ''
    const heading = message ? `${name}: ${message}` : name
    return err.stack.startsWith(heading) ? err.stack : `${heading}\n${err.stack}`
  }
  try {
    return JSON.stringify(err, null, 2)
  } catch {
    return String(err)
  }
})

const copying = ref(false)
async function copyDetails() {
  try {
    copying.value = true
    await navigator.clipboard.writeText(
      [props.title, ...messages.value, '', '--- Detalhes ---', detailsText.value].join('\n'),
    )
    emit('copied')
  } finally {
    copying.value = false
  }
}

const rootClasses = computed(() => {
  const base =
    'rounded-md border text-red-800 dark:text-red-200 bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800'
  const banner = 'w-full not-prose'
  const card = 'p-4'
  const inline = 'inline-flex items-start gap-3 p-2'
  const compact = props.compact ? 'p-2 text-sm' : ''
  const byVariant = props.variant === 'banner' ? banner : props.variant === 'inline' ? inline : card
  return [base, byVariant, compact].join(' ')
})
</script>

<template>
  <Alert
    variant="destructive"
    :class="rootClasses"
    role="alert"
    aria-live="assertive"
    :data-testid="`vue-orbit-error-${testScope}-root`"
  >
    <div class="flex items-start gap-3">
      <div v-if="showIcon" class="pt-0.5">
        <!-- Ícone: triângulo de alerta -->
        <svg
          class="w-5 h-5 md:w-6 md:h-6 text-red-600 dark:text-red-400"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M12 3 1.7 20.3A1 1 0 0 0 2.6 22h18.8a1 1 0 0 0 .9-1.7L12 3Z"
            fill="currentColor"
            opacity=".15"
          />
          <path d="M12 8v6m0 4h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
        </svg>
      </div>

      <div class="flex-1 min-w-0">
        <AlertTitle class="font-semibold leading-tight" :class="compact ? 'text-sm' : 'text-base'">
          {{ title }}
        </AlertTitle>

        <AlertDescription
          ><ul class="mt-1 space-y-1">
            <li v-for="(m, i) in messages" :key="i" class="text-sm/6 break-words">
              {{ m }}
            </li>
          </ul></AlertDescription
        >

        <!-- Details colapsável -->
        <details v-if="detailsText" class="mt-2 group">
          <summary
            :data-testid="`vue-orbit-error-${testScope}-details-toggle`"
            class="cursor-pointer select-none text-xs underline underline-offset-4 decoration-red-400/70 hover:opacity-90"
          >
            Mostrar detalhes técnicos
          </summary>
          <pre
            :data-testid="`vue-orbit-error-${testScope}-details`"
            class="mt-2 max-h-64 overflow-auto rounded bg-black/5 dark:bg-white/5 p-3 text-xs text-red-900 dark:text-red-100"
          ><code>{{ detailsText }}</code></pre>
        </details>

        <!-- Ações -->
        <div class="mt-3 flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            v-if="showRetry"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-md border border-red-300 dark:border-red-700 px-3 py-1.5 text-xs font-medium hover:bg-red-100 dark:hover:bg-red-900/40"
            :data-testid="`vue-orbit-error-${testScope}-retry`"
            @click="emit('retry')"
          >
            <!-- setinha circular -->
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M21 12a9 9 0 1 1-2.64-6.36"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
              />
              <path
                d="M21 5v5h-5"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
            </svg>
            {{ retryLabel }}
          </Button>

          <Button
            variant="outline"
            size="sm"
            v-if="showCopy"
            type="button"
            class="inline-flex items-center gap-1.5 rounded-md border border-red-300 dark:border-red-700 px-3 py-1.5 text-xs font-medium hover:bg-red-100 dark:hover:bg-red-900/40 disabled:opacity-60"
            :disabled="copying"
            :data-testid="`vue-orbit-error-${testScope}-copy`"
            @click="copyDetails"
          >
            <!-- ícone copiar -->
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <rect
                x="9"
                y="9"
                width="11"
                height="11"
                rx="2"
                stroke="currentColor"
                stroke-width="1.6"
              />
              <rect
                x="4"
                y="4"
                width="11"
                height="11"
                rx="2"
                stroke="currentColor"
                stroke-width="1.6"
                opacity=".6"
              />
            </svg>
            {{ copying ? 'Copiando…' : copyLabel }}
          </Button>

          <!-- Slot p/ ações customizadas (ex.: "Abrir ticket", "Ver logs", etc.) -->
          <slot name="actions" />
        </div>
      </div>

      <Button
        variant="outline"
        size="sm"
        v-if="dismissible"
        type="button"
        class="ml-2 shrink-0 rounded-md p-1 text-red-700 hover:bg-red-100 dark:text-red-200 dark:hover:bg-red-900/40"
        aria-label="Fechar"
        :data-testid="`vue-orbit-error-${testScope}-close`"
        @click="emit('close')"
      >
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M6 6l12 12M18 6L6 18"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
          />
        </svg>
      </Button>
    </div>
  </Alert>
</template>
