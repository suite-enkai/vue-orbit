<script setup lang="ts">
import { TabsContent, type TabsContentProps } from 'reka-ui'
import type { HTMLAttributes } from 'vue'
import { reactiveOmit } from '@vueuse/core'
import { cn } from '@/shared/lib/utils'
const props = defineProps<TabsContentProps & { class?: HTMLAttributes['class'] }>()
const forwarded = reactiveOmit(props, 'class')
</script>
<template>
  <TabsContent
    v-bind="forwarded"
    :class="
      cn(
        'min-w-0 outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xl',
        props.class,
      )
    "
    ><slot
  /></TabsContent>
</template>
