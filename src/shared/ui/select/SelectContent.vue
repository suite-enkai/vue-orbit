<script setup lang="ts">
import {
  SelectContent,
  SelectPortal,
  SelectViewport,
  type SelectContentProps,
  type SelectContentEmits,
  useForwardPropsEmits,
} from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from '@/shared/lib/utils'
defineOptions({ inheritAttrs: false })
const props = withDefaults(
  defineProps<SelectContentProps & { class?: HTMLAttributes['class'] }>(),
  { position: 'popper', sideOffset: 4 },
)
const emits = defineEmits<SelectContentEmits>()
const forwarded = useForwardPropsEmits(reactiveOmit(props, 'class'), emits)
</script>
<template>
  <SelectPortal
    ><SelectContent
      v-bind="{ ...$attrs, ...forwarded }"
      data-slot="select-content"
      :class="
        cn(
          'relative z-50 max-h-(--reka-select-content-available-height) min-w-(--reka-select-trigger-width) overflow-y-auto rounded-2xl border bg-popover p-1 text-popover-foreground shadow-lg outline-none',
          props.class,
        )
      "
      ><SelectViewport><slot /></SelectViewport></SelectContent
  ></SelectPortal>
</template>
