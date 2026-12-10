<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { HugeiconsIcon } from '@hugeicons/vue'
import { InformationCircleIcon } from '@hugeicons/core-free-icons'
import { Alert, AlertTitle, AlertDescription } from '@/shared/ui/alert'
import { BusinessFeature } from '@/features/Business'
import { DashboardFeature } from '@/features/Dashboard'
import { GamesFeature } from '@/features/Games'
import { CinemaFeature } from '@/features/Cinema'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/shared/ui/tabs'
const { t } = useI18n()
</script>

<template>
  <div class="space-y-6">
    <Alert
      role="note"
      aria-labelledby="demo-notice-title"
      data-testid="vue-orbit-demo-notice"
      class="border-primary/20 bg-primary/5"
    >
      <HugeiconsIcon :icon="InformationCircleIcon" class="size-5 text-primary" aria-hidden="true" />
      <AlertTitle id="demo-notice-title">{{ t('demo.noticeTitle') }}</AlertTitle>
      <AlertDescription>{{ t('demo.noticeDescription') }}</AlertDescription>
    </Alert>
    <Tabs default-value="business" class="space-y-6" data-testid="vue-orbit-demo-tabs">
      <TabsList :aria-label="t('demo.tabsLabel')" data-testid="vue-orbit-demo-tab-list">
        <TabsTrigger
          class="px-2 text-xs sm:px-6 sm:text-sm"
          value="business"
          data-testid="vue-orbit-demo-tab-business"
          >Business</TabsTrigger
        >
        <TabsTrigger
          class="px-2 text-xs sm:px-6 sm:text-sm"
          value="dashboard"
          data-testid="vue-orbit-demo-tab-dashboard"
          >Dashboard</TabsTrigger
        >
        <TabsTrigger
          class="px-2 text-xs sm:px-6 sm:text-sm"
          value="games"
          data-testid="vue-orbit-demo-tab-games"
          >Games</TabsTrigger
        >
        <TabsTrigger
          class="px-2 text-xs sm:px-6 sm:text-sm"
          value="cinema"
          data-testid="vue-orbit-demo-tab-cinema"
          >Cinema</TabsTrigger
        >
      </TabsList>
      <TabsContent value="business" data-testid="vue-orbit-demo-panel-business"
        ><BusinessFeature
      /></TabsContent>
      <TabsContent value="dashboard" data-testid="vue-orbit-demo-panel-dashboard"
        ><DashboardFeature
      /></TabsContent>
      <TabsContent value="games" data-testid="vue-orbit-demo-panel-games"
        ><GamesFeature
      /></TabsContent>
      <TabsContent value="cinema" data-testid="vue-orbit-demo-panel-cinema"
        ><CinemaFeature
      /></TabsContent>
    </Tabs>
  </div>
</template>
