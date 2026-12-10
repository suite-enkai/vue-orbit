<script setup lang="ts">
import { TabsList, type TabsListProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from '@/shared/lib/utils'
const props = defineProps<TabsListProps & { class?: HTMLAttributes['class'] }>()
const forwarded = reactiveOmit(props, 'class')
</script>
<template>
  <TabsList
    v-bind="forwarded"
    :class="
      cn(
        'inline-flex w-fit items-center gap-1 rounded-full bg-muted p-1 text-muted-foreground',
        props.class,
      )
    "
    ><slot
  /></TabsList>
</template>
