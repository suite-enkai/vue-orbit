import { inject, provide, type InjectionKey } from 'vue'

export interface DemoRevealSequenceOptions {
  baseDelay?: number
  stepDelay?: number
}

interface QueueEntry {
  order: number
  sequence: number
  reveal: () => void
}

export interface DemoRevealSequence {
  enqueue: (order: number, reveal: () => void) => () => void
}

const DEMO_REVEAL_SEQUENCE_KEY: InjectionKey<DemoRevealSequence> = Symbol('demo-reveal-sequence')

export const DEFAULT_REVEAL_BASE_DELAY = 300
export const DEFAULT_REVEAL_STEP_DELAY = 105

/**
 * Coordena a revelação sequencial dos blocos da Demo com fila de prioridade viva.
 * Mesmo que o IntersectionObserver entregue callbacks em frames distintos, os itens
 * pendentes são ordenados por `order` antes da primeira revelação e liberados em onda.
 */
export function createDemoRevealSequence(
  options: DemoRevealSequenceOptions = {},
): DemoRevealSequence {
  const baseDelay = options.baseDelay ?? DEFAULT_REVEAL_BASE_DELAY
  const stepDelay = options.stepDelay ?? DEFAULT_REVEAL_STEP_DELAY

  const queue: QueueEntry[] = []
  let timer: ReturnType<typeof setTimeout> | null = null
  let lastRevealAt = Number.NEGATIVE_INFINITY
  let sequence = 0

  function popNext() {
    timer = null
    const next = queue.shift()!
    lastRevealAt = Date.now()
    next.reveal()
    if (queue.length) {
      timer = setTimeout(popNext, stepDelay)
    }
  }

  function scheduleNext() {
    if (timer !== null) return
    const now = Date.now()
    const nextAt = Math.max(now + baseDelay, lastRevealAt + stepDelay)
    timer = setTimeout(popNext, Math.max(0, nextAt - now))
  }

  return {
    enqueue(order, reveal) {
      const entry: QueueEntry = { order, sequence: sequence++, reveal }
      queue.push(entry)
      queue.sort((a, b) => a.order - b.order || a.sequence - b.sequence)
      scheduleNext()
      return () => {
        const index = queue.indexOf(entry)
        if (index !== -1) queue.splice(index, 1)
        if (!queue.length && timer !== null) {
          clearTimeout(timer)
          timer = null
        }
      }
    },
  }
}

export function provideDemoRevealSequence(options?: DemoRevealSequenceOptions) {
  const controller = createDemoRevealSequence(options)
  provide(DEMO_REVEAL_SEQUENCE_KEY, controller)
  return controller
}

export function useDemoRevealSequence() {
  return inject(DEMO_REVEAL_SEQUENCE_KEY, null)
}
