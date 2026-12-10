<script setup lang="ts">
import { MotionConfig } from 'motion-v'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useTemplateRef, watch } from 'vue'
import { useI18n } from 'vue-i18n'

import { AppPreferences } from '@/shared/components/AppPreferences'
import { AppMenubar } from '@/shared/components/AppMenubar'
import { Spinner } from '@/shared/ui/spinner'
import { AppFooter } from '@/shared/components/AppFooter'
import { TheScrollToTop } from '@/shared/components/TheScrollToTop'

const { t, locale } = useI18n()

/**
 * Título da página a partir do meta da rota.
 * Em cada rota, defina meta: { title: 'chave.i18n' }.
 */
const route = useRoute()
const mainContent = useTemplateRef('mainContent')
function skipToContent() {
  mainContent.value!.focus({ preventScroll: true })
  mainContent.value!.scrollIntoView({ block: 'start' })
}
function updateTitle() {
  const base = 'Vue Orbit'
  const current = typeof route.meta?.title === 'string' ? route.meta.title : ''
  document.title = current ? `${t(current)} · ${base}` : base
}
watch([() => route.fullPath, locale], updateTitle, { immediate: true })
</script>

<template>
  <MotionConfig reduced-motion="user" :transition="{ duration: 0.24, ease: 'easeOut' }">
    <!-- Atalho disponível por foco programático, fora da sequência de Tab. -->
    <a
      data-testid="vue-orbit-navigation-skip"
      href="#main-content"
      tabindex="-1"
      @click.prevent="skipToContent"
      class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-white dark:focus:bg-zinc-800 focus:px-3 focus:py-2 focus:rounded"
    >
      {{ t('nav.skip') }}
    </a>

    <div class="min-h-dvh grid grid-cols-1 grid-rows-[auto_1fr_auto] bg-background text-foreground">
      <!-- Header -->
      <header class="sticky top-0 z-40 pt-4 pb-2">
        <div
          data-testid="vue-orbit-navigation-bar"
          class="mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto] items-center gap-x-3 gap-y-3 rounded-[1.75rem] border border-zinc-200/80 bg-zinc-100/95 p-2 shadow-[0_8px_28px_#00000008,inset_0_1px_0_#ffffff] backdrop-blur-xl lg:grid-cols-[1fr_auto_1fr] lg:gap-x-5 lg:rounded-full dark:border-white/10 dark:bg-[#111113]/95 dark:shadow-[0_8px_28px_#00000040,inset_0_1px_0_#ffffff0a]"
        >
          <RouterLink
            data-testid="vue-orbit-navigation-brand"
            to="/"
            class="inline-flex h-11 w-fit items-center gap-2.5 rounded-full px-2.5 text-sm font-semibold tracking-tight transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:px-4"
          >
            <img src="@/assets/logo.svg" alt="" class="size-7 dark:invert" />
            Vue Orbit
          </RouterLink>

          <AppMenubar
            embedded
            class="col-span-2 row-start-2 w-full justify-self-center border-t border-zinc-200/70 pt-2 sm:w-auto sm:border-0 sm:pt-0 lg:col-span-1 lg:col-start-2 lg:row-start-1 dark:border-white/10"
          />
          <AppPreferences
            embedded
            test-scope="header"
            class="col-start-2 row-start-1 justify-self-end lg:col-start-3 lg:border-l lg:border-zinc-200 lg:pl-3 dark:lg:border-white/10"
          />
        </div>
      </header>

      <!-- Main (RouterView com Suspense) -->
      <main
        data-testid="vue-orbit-navigation-content"
        id="main-content"
        ref="mainContent"
        tabindex="-1"
        class="container mx-auto min-w-0 w-full max-w-6xl px-4 py-6"
      >
        <RouterView v-slot="{ Component }">
          <Suspense>
            <component :is="Component" />
            <template #fallback>
              <div
                data-testid="vue-orbit-navigation-loading"
                class="flex items-center justify-center py-16"
              >
                <Spinner class="size-6" />
              </div>
            </template>
          </Suspense>
        </RouterView>
      </main>
      <AppFooter :show-callout="route.name === 'Home'" />
      <TheScrollToTop />
    </div>
  </MotionConfig>
</template>
