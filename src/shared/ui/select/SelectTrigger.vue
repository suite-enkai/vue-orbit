<script setup lang="ts">
import { SelectTrigger, SelectIcon, type SelectTriggerProps, useForwardProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArrowDown01Icon } from '@hugeicons/core-free-icons'
import { cn } from '@/shared/lib/utils'
const props = defineProps<SelectTriggerProps & { class?: HTMLAttributes['class'] }>()
const forwarded = useForwardProps(reactiveOmit(props, 'class'))
</script>
<template>
  <SelectTrigger
    v-bind="forwarded"
    data-slot="select-trigger"
    :class="
      cn(
        'inline-flex h-9 items-center justify-between gap-2 rounded-full border bg-background px-3 text-sm text-foreground outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
        props.class,
      )
    "
    ><slot /><SelectIcon as-child
      ><HugeiconsIcon
        :icon="ArrowDown01Icon"
        class="size-3.5 shrink-0 text-muted-foreground"
        aria-hidden="true" /></SelectIcon
  ></SelectTrigger>
</template>
