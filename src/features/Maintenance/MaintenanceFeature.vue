<script setup lang="ts">
import { RouterView } from 'vue-router'
import { TheTemplate } from '@/shared/components'
</script>

<template>
  <TheTemplate>
    <template #pagina><RouterView /></template>
  </TheTemplate>
</template>
