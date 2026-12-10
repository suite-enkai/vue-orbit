<script setup lang="ts">
import {
  SelectItem,
  SelectItemText,
  SelectItemIndicator,
  type SelectItemProps,
  useForwardProps,
} from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { HugeiconsIcon } from '@hugeicons/vue'
import { Tick02Icon } from '@hugeicons/core-free-icons'
import { cn } from '@/shared/lib/utils'
const props = defineProps<SelectItemProps & { class?: HTMLAttributes['class'] }>()
const forwarded = useForwardProps(reactiveOmit(props, 'class'))
</script>
<template>
  <SelectItem
    v-bind="forwarded"
    data-slot="select-item"
    :class="
      cn(
        'relative flex cursor-default items-center gap-2 rounded-xl py-2 pr-8 pl-3 text-sm outline-none select-none data-[highlighted]:bg-accent data-[highlighted]:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        props.class,
      )
    "
    ><SelectItemText><slot /></SelectItemText
    ><SelectItemIndicator class="absolute right-2 flex items-center"
      ><HugeiconsIcon :icon="Tick02Icon" class="size-4" aria-hidden="true" /></SelectItemIndicator
  ></SelectItem>
</template>
