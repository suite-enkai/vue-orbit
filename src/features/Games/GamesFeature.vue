<script setup lang="ts">
import { computed, ref } from 'vue'
import { motion } from 'motion-v'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { useI18n } from 'vue-i18n'
import { HugeiconsIcon } from '@hugeicons/vue'
import {
  Search01Icon,
  ShoppingCart01Icon,
  GameController03Icon,
  FireIcon,
  GiftIcon,
  ArrowUpRight01Icon,
} from '@hugeicons/core-free-icons'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/shared/ui/dialog'
import { cover, games, heroes, platforms, deals, type Game } from './data/catalog'

const { t, locale } = useI18n()
const { reducedMotion, entrance, interaction } = useAppMotion()
const reveal = computed(() => ({
  initial: reducedMotion.value ? (false as const) : { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  inViewOptions: { once: true, amount: 0.1 },
  transition: { duration: reducedMotion.value ? 0 : 0.45, ease: 'easeOut' as const },
}))
const search = ref('')
const platform = ref('all')
const budget = ref(0)
const slide = ref('nba')
const selected = ref<Game>()
const dialogOpen = ref(false)
const added = ref<string[]>([])
const hero = computed(() => heroes.find((item) => item.id === slide.value)!)
const filtered = computed(() =>
  games.filter(
    (game) =>
      game.name.toLowerCase().includes(search.value.trim().toLowerCase()) &&
      (platform.value === 'all' || game.platform === platform.value) &&
      (!budget.value || game.price <= budget.value),
  ),
)
const money = (value: number) =>
  new Intl.NumberFormat(locale.value, { style: 'currency', currency: 'BRL' }).format(value)
function reset() {
  search.value = ''
  platform.value = 'all'
  budget.value = 0
}
let opener: HTMLElement
function restoreFocus(event: Event) {
  event.preventDefault()
  opener.focus({ preventScroll: true })
}
function openGame(game: Game, event: MouseEvent) {
  opener = event.currentTarget as HTMLElement
  selected.value = game
  dialogOpen.value = true
}
</script>

<template>
  <motion.section
    v-bind="entrance"
    data-testid="vue-orbit-games-page"
    class="overflow-hidden rounded-2xl bg-[#0d0d10] text-zinc-100 shadow-xl ring-1 ring-white/10"
  >
    <header
      class="flex flex-wrap items-center justify-between gap-4 bg-violet-700 px-5 py-4 sm:px-10"
    >
      <div class="flex items-center gap-2 text-xl font-extrabold tracking-tight">
        <HugeiconsIcon :icon="GameController03Icon" class="size-7" aria-hidden="true" />ORBIT<span
          class="font-normal text-violet-200"
          >GAMES</span
        >
      </div>
      <p class="hidden text-xs text-violet-100 lg:block">{{ t('games.tagline') }}</p>
      <div class="flex w-full items-center gap-4 sm:w-auto">
        <div class="relative flex-1 sm:w-64">
          <HugeiconsIcon
            :icon="Search01Icon"
            class="absolute top-2.5 left-3 size-4 text-violet-200"
            aria-hidden="true"
          />
          <Input
            v-model="search"
            data-testid="vue-orbit-games-search"
            :aria-label="t('games.search')"
            :placeholder="t('games.search')"
            class="h-9 rounded-lg border-transparent bg-black/35 pl-9 text-white placeholder:text-violet-200 focus-visible:ring-white/50"
          />
        </div>
        <span
          data-testid="vue-orbit-games-cart"
          role="status"
          class="flex items-center gap-2 text-sm"
          ><HugeiconsIcon :icon="ShoppingCart01Icon" class="size-5" aria-hidden="true" /><span
            class="sr-only"
            >{{ t('games.cart') }}</span
          ><motion.span
            :key="added.length"
            class="inline-block tabular-nums"
            :initial="reducedMotion ? false : { scale: 0.7 }"
            :animate="{ scale: 1 }"
            :transition="{ duration: reducedMotion ? 0 : 0.25 }"
            >{{ added.length }}</motion.span
          ></span
        >
      </div>
    </header>

    <div class="space-y-10 px-5 py-6 sm:px-10 sm:py-8 lg:px-14">
      <div class="space-y-4">
        <div
          data-testid="vue-orbit-games-hero"
          class="relative isolate flex min-h-80 items-end overflow-hidden rounded-xl bg-violet-950 p-6 sm:min-h-96 sm:p-10"
        >
          <motion.img
            :key="hero.id"
            :initial="reducedMotion ? false : { opacity: 0, scale: 1.04 }"
            :animate="{ opacity: 0.8, scale: 1 }"
            :transition="{ duration: reducedMotion ? 0 : 0.65 }"
            :src="cover(hero.app)"
            alt=""
            class="absolute inset-0 -z-20 size-full object-cover opacity-80"
            fetchpriority="high"
          />
          <div
            class="absolute inset-0 -z-10 bg-linear-to-r from-violet-950 via-violet-950/65 to-transparent"
          ></div>
          <div class="max-w-lg space-y-5">
            <!-- Slides share a grid cell so the tallest translated title reserves space. -->
            <div class="grid">
              <motion.div
                v-for="item in heroes"
                :key="item.id"
                :initial="false"
                :animate="{ opacity: hero.id === item.id ? 1 : 0 }"
                :transition="{ duration: reducedMotion ? 0 : 0.24 }"
                :aria-hidden="hero.id !== item.id"
                :class="hero.id === item.id ? 'visible' : 'invisible'"
                class="col-start-1 row-start-1 space-y-5"
              >
                <span
                  class="inline-flex rounded-md bg-white/15 px-3 py-1 text-xs font-bold tracking-widest"
                  >{{ item.name }}</span
                >
                <h1
                  class="text-4xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl"
                >
                  {{ t(`games.hero.${item.title}`) }}
                </h1>
              </motion.div>
            </div>
            <p class="max-w-sm text-sm leading-6 text-violet-100">
              {{ t('games.hero.description') }}
            </p>
            <Button
              data-testid="vue-orbit-games-explore"
              class="rounded-lg bg-white text-violet-950 hover:bg-violet-100"
              @click="reset()"
              ><span>{{ t('games.explore') }}</span
              ><HugeiconsIcon :icon="ArrowUpRight01Icon" class="size-4" aria-hidden="true"
            /></Button>
          </div>
          <div
            class="absolute right-5 bottom-5 hidden items-center gap-3 rounded-lg bg-black/60 p-3 sm:flex"
          >
            <span class="rounded-full bg-pink-600 px-2 py-1 text-xs font-bold"
              >−{{ hero.discount }}%</span
            ><span class="font-semibold">{{ money(hero.price) }}</span>
          </div>
        </div>
        <div class="flex justify-center gap-2" :aria-label="t('games.banners')">
          <motion.button
            v-bind="interaction"
            v-for="item in heroes"
            :key="item.id"
            :data-testid="`vue-orbit-games-slide-${item.id}`"
            :aria-label="item.name"
            :aria-pressed="slide === item.id"
            class="flex size-7 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:outline-none"
            @click="slide = item.id"
          >
            <span
              class="size-2 rounded-full"
              :class="slide === item.id ? 'bg-violet-400' : 'bg-zinc-500'"
            ></span>
          </motion.button>
        </div>
      </div>

      <motion.section v-bind="reveal" class="space-y-4" :aria-label="t('games.platforms')">
        <div class="flex items-center justify-between gap-3">
          <h2 class="flex items-center gap-3 text-lg font-bold">
            <span class="flex size-8 items-center justify-center rounded-lg bg-violet-600"
              ><HugeiconsIcon :icon="GiftIcon" class="size-5" aria-hidden="true" /></span
            >{{ t('games.platforms') }}
          </h2>
          <motion.button
            v-bind="interaction"
            data-testid="vue-orbit-games-reset"
            class="rounded-md bg-white/5 px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-violet-400"
            @click="reset"
          >
            {{ t('games.viewAll') }}
          </motion.button>
        </div>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <motion.button
            v-bind="interaction"
            v-for="item in platforms"
            :key="item.id"
            :data-testid="`vue-orbit-games-platform-${item.id}`"
            :aria-pressed="platform === item.id"
            class="flex min-h-32 flex-col items-center justify-between gap-4 rounded-xl border bg-zinc-900 px-3 py-5 transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:outline-none motion-reduce:transform-none motion-reduce:transition-none"
            :class="platform === item.id ? 'border-violet-400' : 'border-white/5'"
            @click="platform = platform === item.id ? 'all' : item.id"
          >
            <span
              aria-hidden="true"
              class="my-auto font-extrabold text-zinc-300"
              :class="
                item.id === 'nintendo' || item.id === 'riot' ? 'text-xl tracking-tight' : 'text-4xl'
              "
              >{{ item.mark }}</span
            ><span class="text-xs text-zinc-300">{{ item.name }}</span>
          </motion.button>
        </div>
      </motion.section>

      <motion.section
        v-bind="reveal"
        class="space-y-4 border-t border-white/5 pt-7"
        :aria-label="t('games.hotDeals')"
      >
        <h2 class="flex items-center gap-3 text-lg font-bold">
          <span class="flex size-8 items-center justify-center rounded-lg bg-pink-600"
            ><HugeiconsIcon :icon="FireIcon" class="size-5" aria-hidden="true" /></span
          >{{ t('games.hotDeals') }}
        </h2>
        <div class="grid gap-4 sm:grid-cols-3">
          <motion.button
            v-bind="interaction"
            v-for="game in deals"
            :key="game.id"
            :data-testid="`vue-orbit-games-deal-${game.id}`"
            class="group relative overflow-hidden rounded-xl bg-zinc-900 text-left focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:outline-none"
            @click="openGame(game, $event)"
          >
            <img
              :src="cover(game.app)"
              alt=""
              loading="lazy"
              class="aspect-video w-full object-cover transition duration-300 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
            /><span
              class="absolute inset-x-0 bottom-0 bg-linear-to-t from-black to-transparent px-4 pt-12 pb-3 text-sm font-bold text-white"
              >{{ game.name }}</span
            >
          </motion.button>
        </div>
      </motion.section>

      <motion.section v-bind="reveal" class="space-y-4" :aria-label="t('games.trending')">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="flex items-center gap-3 text-lg font-bold">
            <span class="flex size-8 items-center justify-center rounded-lg bg-violet-600"
              ><HugeiconsIcon :icon="ArrowUpRight01Icon" class="size-5" aria-hidden="true" /></span
            >{{ t('games.trending') }}
          </h2>
          <p class="text-xs text-zinc-400" data-testid="vue-orbit-games-result-count" role="status">
            {{ t('games.results', { count: filtered.length }) }}
          </p>
        </div>
        <div data-testid="vue-orbit-games-results" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <motion.button
            v-bind="interaction"
            v-for="game in filtered"
            :key="game.id"
            :data-testid="`vue-orbit-games-product-${game.id}`"
            class="group overflow-hidden rounded-xl border border-white/5 bg-zinc-900 text-left transition hover:border-violet-400/60 focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:outline-none"
            @click="openGame(game, $event)"
          >
            <div class="overflow-hidden">
              <img
                :src="cover(game.app)"
                :alt="game.name"
                loading="lazy"
                class="aspect-video w-full object-cover transition duration-300 group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none"
              />
            </div>
            <div class="space-y-3 p-3">
              <h3 class="truncate text-sm font-semibold">{{ game.name }}</h3>
              <div class="flex items-center justify-between gap-2">
                <span class="text-[10px] font-bold tracking-wider text-zinc-400">{{
                  game.platform.toUpperCase()
                }}</span
                ><span class="flex items-center gap-2"
                  ><span
                    v-if="game.discount"
                    class="rounded-full bg-pink-600 px-2 py-1 text-[10px] font-bold"
                    >−{{ game.discount }}%</span
                  ><span class="text-xs font-semibold">{{ money(game.price) }}</span></span
                >
              </div>
            </div>
          </motion.button>
        </div>
        <div
          v-if="!filtered.length"
          data-testid="vue-orbit-games-empty"
          class="space-y-3 rounded-xl border border-white/10 py-12 text-center"
        >
          <p class="text-sm text-zinc-300">{{ t('games.empty') }}</p>
          <Button data-testid="vue-orbit-games-clear" variant="secondary" @click="reset">{{
            t('games.clear')
          }}</Button>
        </div>
      </motion.section>

      <motion.section
        v-bind="reveal"
        class="space-y-4 border-t border-white/5 pt-7"
        :aria-label="t('games.budget')"
      >
        <h2 class="text-lg font-bold">{{ t('games.budget') }}</h2>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <motion.button
            v-bind="interaction"
            v-for="value in [5, 10, 15, 20]"
            :key="value"
            :data-testid="`vue-orbit-games-budget-${value}`"
            :aria-pressed="budget === value"
            class="rounded-xl border bg-zinc-900 px-4 py-5 text-center hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:outline-none"
            :class="budget === value ? 'border-violet-400' : 'border-white/5'"
            @click="budget = budget === value ? 0 : value"
          >
            <span class="block text-[10px] font-semibold tracking-widest text-zinc-400">{{
              t('games.upTo')
            }}</span
            ><span class="text-2xl font-extrabold text-zinc-200 sm:text-3xl">{{
              money(value)
            }}</span>
          </motion.button>
        </div>
      </motion.section>
      <footer
        class="flex flex-wrap justify-between gap-3 border-t border-white/5 pt-6 text-xs text-zinc-500"
      >
        <span>ORBIT GAMES</span>
        <p>{{ t('games.disclaimer') }}</p>
      </footer>
    </div>
    <Dialog v-model:open="dialogOpen">
      <DialogContent
        data-testid="vue-orbit-games-details"
        close-test-id="vue-orbit-games-details-close"
        @close-auto-focus="restoreFocus"
      >
        <template v-if="selected">
          <DialogHeader
            ><DialogTitle>{{ selected.name }}</DialogTitle
            ><DialogDescription>{{ t('games.details') }}</DialogDescription></DialogHeader
          >
          <img
            :src="cover(selected.app)"
            :alt="selected.name"
            class="aspect-video w-full rounded-xl object-cover"
          />
          <div class="flex items-center justify-between">
            <span class="text-sm uppercase">{{ selected.platform }}</span
            ><span class="text-lg font-bold">{{ money(selected.price) }}</span>
          </div>
          <Button
            data-testid="vue-orbit-games-add"
            :disabled="added.includes(selected.id)"
            @click="added.push(selected.id)"
            >{{ t(added.includes(selected.id) ? 'games.added' : 'games.add') }}</Button
          >
          <p
            v-if="added.includes(selected.id)"
            role="status"
            data-testid="vue-orbit-games-added"
            class="text-sm text-muted-foreground"
          >
            {{ t('games.addedNotice') }}
          </p>
        </template>
      </DialogContent>
    </Dialog>
  </motion.section>
</template>
