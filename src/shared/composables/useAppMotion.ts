import { computed } from 'vue'
import { useReducedMotion, type MotionProps } from 'motion-v'

/** Padrões discretos da base. Movimento reduzido também elimina fades e atrasos. */
export function useAppMotion() {
  const reducedMotion = useReducedMotion()
  const entrance = computed<Pick<MotionProps, 'initial' | 'animate' | 'transition'>>(() => ({
    initial: reducedMotion.value ? false : { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reducedMotion.value ? 0 : 0.24, ease: 'easeOut' },
  }))
  const interaction = computed<Pick<MotionProps, 'whileHover' | 'whilePress' | 'transition'>>(
    () => ({
      whileHover: reducedMotion.value ? undefined : { y: -3 },
      whilePress: reducedMotion.value ? undefined : { scale: 0.99 },
      transition: { duration: reducedMotion.value ? 0 : 0.18, ease: 'easeOut' },
    }),
  )
  return { reducedMotion, entrance, interaction }
}
