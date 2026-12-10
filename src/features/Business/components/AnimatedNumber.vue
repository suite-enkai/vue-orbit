<script setup lang="ts">
import { computed } from 'vue'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { useAnimatedNumber } from '../composables/useAnimatedNumber'

const props = withDefaults(
  defineProps<{
    value: number
    active?: boolean
    format: (value: number) => string
  }>(),
  {
    active: true,
  },
)

const { reducedMotion } = useAppMotion()
const animated = useAnimatedNumber(
  () => props.value,
  () => props.active,
  reducedMotion,
)
const formatted = computed(() => props.format(animated.value))
</script>

<template>{{ formatted }}</template>
