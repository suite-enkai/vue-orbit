import { onScopeDispose, ref, watch, type Ref } from 'vue'
import { animate } from 'motion-v'

export const DEMO_FLUID_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

/**
 * Interpola suavemente valores numéricos quando o bloco é revelado ou filtrado.
 * Respeita movimento reduzido e mantém atualização síncrona quando não há IntersectionObserver.
 */
export function useAnimatedNumber(
  target: () => number,
  active: () => boolean,
  reducedMotion: Ref<boolean>,
) {
  const canAnimate = typeof IntersectionObserver !== 'undefined'
  const current = ref(active() || reducedMotion.value || !canAnimate ? target() : 0)
  let controls: ReturnType<typeof animate> | null = null

  function stop() {
    controls?.stop()
    controls = null
  }

  function animateTo(next: number, from: number, duration: number) {
    stop()
    if (from === next) {
      current.value = next
      return
    }
    controls = animate(from, next, {
      duration,
      ease: DEMO_FLUID_EASE,
      onUpdate(latest) {
        current.value = latest
      },
      onComplete() {
        current.value = next
        controls = null
      },
    })
  }

  watch([target, active, reducedMotion], ([next, isActive, reduced], [prevTarget, prevActive]) => {
    if (reduced || !canAnimate) {
      stop()
      current.value = next
      return
    }
    if (!isActive) {
      stop()
      current.value = 0
      return
    }
    if (!prevActive) {
      animateTo(next, 0, 0.62)
    } else if (next !== prevTarget) {
      animateTo(next, current.value, 0.4)
    }
  })

  onScopeDispose(stop)
  return current
}
