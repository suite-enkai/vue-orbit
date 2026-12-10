<script setup lang="ts">
import { useI18n } from 'vue-i18n'
const { t } = useI18n()
import type { HTMLAttributes } from 'vue'
import { cn } from '@/shared/lib/utils'
import { DialogClose } from 'reka-ui'
import { Button } from '@/shared/ui/button'

const props = withDefaults(
  defineProps<{
    class?: HTMLAttributes['class']
    showCloseButton?: boolean
  }>(),
  {
    showCloseButton: false,
  },
)
</script>

<template>
  <div
    data-slot="dialog-footer"
    :class="cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', props.class)"
  >
    <slot />
    <DialogClose v-if="showCloseButton" as-child>
      <Button variant="outline">
        {{ t('global.fechar') }}
      </Button>
    </DialogClose>
  </div>
</template>
