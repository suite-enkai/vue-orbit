<script setup lang="ts">
import { motion } from 'motion-v'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { HugeiconsIcon } from '@hugeicons/vue'
import {
  ArrowUpRight01Icon,
  GithubIcon,
  Compass01Icon,
  CubeIcon,
  InformationCircleIcon,
  BookOpen01Icon,
  CodeIcon,
  FlashIcon,
  Layers01Icon,
  DatabaseIcon,
  Search01Icon,
} from '@hugeicons/core-free-icons'
import { Button } from '@/shared/ui/button'
import { TheFooterWordmark } from '@/shared/components/TheFooterWordmark'
import grid from '@/assets/footer-grid.svg'

const { interaction } = useAppMotion()
const { t } = useI18n()
defineProps<{ showCallout?: boolean }>()

// IDs públicos e estáveis: também compõem os seletores registrados em TAGS.md.
const groups = [
  {
    id: 'explore',
    links: [
      { id: 'home', icon: Compass01Icon, label: 'nav.home', href: '/', external: false },
      { id: 'demo', icon: CubeIcon, label: 'nav.demo', href: '/demo', external: false },
      {
        id: 'about',
        icon: InformationCircleIcon,
        label: 'nav.about',
        href: '/about',
        external: false,
      },
      {
        id: 'github',
        icon: GithubIcon,
        label: 'footer.links.github',
        href: 'https://github.com/suite-enkai/vue-orbit',
        external: true,
      },
    ],
  },
  {
    id: 'learn',
    links: [
      {
        id: 'guide',
        icon: BookOpen01Icon,
        label: 'footer.links.guide',
        href: '/maintenance',
        external: false,
      },
      {
        id: 'vue',
        icon: CodeIcon,
        label: 'footer.links.vue',
        href: 'https://vuejs.org/guide/quick-start.html',
        external: true,
      },
      {
        id: 'vite',
        icon: FlashIcon,
        label: 'footer.links.vite',
        href: 'https://viteplus.dev/guide/',
        external: true,
      },
    ],
  },
  {
    id: 'build',
    links: [
      {
        id: 'components',
        icon: Layers01Icon,
        label: 'footer.links.components',
        href: 'https://www.shadcn-vue.com/docs/components',
        external: true,
      },
      {
        id: 'state',
        icon: DatabaseIcon,
        label: 'footer.links.state',
        href: 'https://pinia.vuejs.org/core-concepts/',
        external: true,
      },
      {
        id: 'queries',
        icon: Search01Icon,
        label: 'footer.links.queries',
        href: 'https://pinia-colada.esm.dev/quick-start.html',
        external: true,
      },
    ],
  },
] as const
</script>

<template>
  <footer data-testid="vue-orbit-footer" class="px-4 pt-10 pb-6 sm:pt-16">
    <div class="mx-auto w-full max-w-6xl">
      <section
        v-if="showCallout"
        data-testid="vue-orbit-footer-callout"
        aria-labelledby="footer-cta-title"
        class="relative rounded-3xl bg-primary"
      >
        <div
          class="relative isolate overflow-hidden rounded-3xl bg-linear-to-b from-black/10 via-black/25 to-black/60 px-6 py-14 text-center text-white shadow-[inset_0_1px_0_#ffffff25] sm:px-12 sm:py-16"
        >
          <img
            :src="grid"
            alt=""
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover opacity-70"
          />
          <div class="mx-auto flex max-w-2xl flex-col items-center">
            <div
              aria-hidden="true"
              class="mb-6 flex size-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-[0_0_30px_#ffffff15,inset_0_1px_0_#ffffff15]"
            >
              <img src="@/assets/logo.svg" alt="" class="size-9 brightness-0 invert" />
            </div>
            <h2
              id="footer-cta-title"
              data-testid="vue-orbit-footer-cta-title"
              class="max-w-xl text-3xl leading-tight font-medium tracking-tight text-balance sm:text-[2.5rem]"
            >
              {{ t('footer.ctaTitle') }}
            </h2>
            <p
              class="mt-4 max-w-xl text-sm leading-6 text-white/80 text-pretty sm:text-base sm:leading-7"
            >
              {{ t('footer.ctaDescription') }}
            </p>
            <motion.div v-bind="interaction" class="mt-8">
              <Button
                as-child
                size="lg"
                class="h-12 gap-2 rounded-full border border-white/70 bg-white px-8 text-base text-zinc-950 shadow-[0_0_24px_#ffffff30] hover:bg-zinc-100 focus-visible:border-white focus-visible:ring-white/70"
              >
                <a
                  data-testid="vue-orbit-footer-github"
                  href="https://github.com/suite-enkai/vue-orbit"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <HugeiconsIcon :icon="GithubIcon" class="size-5" aria-hidden="true" />
                  {{ t('footer.ctaAction') }}
                </a>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      <div
        :class="{ 'mt-3': showCallout }"
        class="relative isolate overflow-hidden rounded-4xl border border-border bg-muted/30 text-foreground px-4 pt-7 sm:rounded-[2.5rem] sm:px-8 sm:pt-10"
      >
        <div
          data-testid="vue-orbit-footer-bar"
          class="relative z-10 rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:rounded-4xl sm:p-10"
        >
          <div class="grid gap-10 lg:grid-cols-[1.3fr_1.7fr] lg:gap-16">
            <div class="space-y-4">
              <RouterLink
                data-testid="vue-orbit-footer-brand"
                to="/"
                class="inline-flex items-center gap-2.5 rounded-lg text-lg font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <img src="@/assets/logo.svg" alt="" class="size-7 dark:invert" />
                Vue Orbit
              </RouterLink>
              <p class="max-w-xs text-sm leading-7 text-muted-foreground">
                {{ t('footer.description') }}
              </p>
              <div class="space-y-2 text-xs text-muted-foreground">
                <a
                  data-testid="vue-orbit-footer-enkai-link"
                  href="https://enkai.cc"
                  class="inline-flex rounded-sm underline underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                  >Suite enkai · enkai.cc</a
                >
              </div>
              <p class="text-xs font-medium tracking-wide text-muted-foreground">
                Vue · TypeScript · Vite+
              </p>
            </div>
            <div class="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3">
              <nav
                v-for="group in groups"
                :key="group.id"
                :data-testid="`vue-orbit-footer-group-${group.id}`"
                :aria-label="t(`footer.groups.${group.id}`)"
              >
                <h3 class="mb-4 text-xs font-semibold text-foreground">
                  {{ t(`footer.groups.${group.id}`) }}
                </h3>
                <ul class="space-y-3">
                  <li v-for="link in group.links" :key="link.id">
                    <component
                      :is="link.external ? 'a' : RouterLink"
                      v-bind="link.external ? { href: link.href } : { to: link.href }"
                      :data-testid="`vue-orbit-footer-link-${group.id}-${link.id}`"
                      :target="link.id === 'github' ? '_blank' : undefined"
                      :rel="link.id === 'github' ? 'noopener noreferrer' : undefined"
                      class="group inline-flex items-center gap-2 rounded-sm text-xs leading-5 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                    >
                      <HugeiconsIcon :icon="link.icon" class="size-4 shrink-0" aria-hidden="true" />
                      {{ t(link.label) }}
                      <HugeiconsIcon
                        v-if="link.external"
                        :icon="ArrowUpRight01Icon"
                        class="size-3 shrink-0 opacity-50 transition-opacity group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </component>
                  </li>
                </ul>
              </nav>
            </div>
          </div>
          <div
            class="mt-8 flex flex-col gap-3 border-t border-border pt-5 text-xs sm:flex-row sm:items-center sm:justify-between"
          >
            <p data-testid="vue-orbit-footer-copyright" class="text-muted-foreground">
              © {{ new Date().getFullYear() }} Vue Orbit. {{ t('footer.rights') }}
            </p>
            <p data-testid="vue-orbit-footer-tagline" class="font-medium text-foreground">
              {{ t('app.tagline') }}
            </p>
          </div>
        </div>
        <TheFooterWordmark />
      </div>
    </div>
  </footer>
</template>
