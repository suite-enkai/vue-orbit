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
import { Badge } from '@/shared/ui/badge'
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
const { reducedMotion, entrance } = useAppMotion()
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
    class="overflow-hidden rounded-2xl border bg-background text-foreground"
  >
    <header
      class="flex flex-wrap items-center justify-between gap-4 border-b bg-card text-card-foreground px-5 py-4 sm:px-10"
    >
      <div class="flex items-center gap-2 text-xl font-extrabold tracking-tight">
        <HugeiconsIcon :icon="GameController03Icon" class="size-7" aria-hidden="true" />ORBIT<span
          class="font-normal text-muted-foreground"
          >GAMES</span
        >
      </div>
      <p class="hidden text-xs text-muted-foreground lg:block">{{ t('games.tagline') }}</p>
      <div class="flex w-full items-center gap-4 sm:w-auto">
        <div class="relative flex-1 sm:w-64">
          <HugeiconsIcon
            :icon="Search01Icon"
            class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            v-model="search"
            data-testid="vue-orbit-games-search"
            :aria-label="t('games.search')"
            :placeholder="t('games.search')"
            class="pl-9"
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
          class="relative isolate flex min-h-80 items-end overflow-hidden rounded-xl bg-muted text-white p-6 sm:min-h-96 sm:p-10"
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
            class="absolute inset-0 -z-10 bg-linear-to-r from-black/90 via-black/65 to-transparent"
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
                <Badge variant="secondary">{{ item.name }}</Badge>
                <h1
                  class="text-4xl leading-tight font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl"
                >
                  {{ t(`games.hero.${item.title}`) }}
                </h1>
              </motion.div>
            </div>
            <p class="max-w-sm text-sm leading-6 text-white/80">
              {{ t('games.hero.description') }}
            </p>
            <Button data-testid="vue-orbit-games-explore" variant="secondary" @click="reset()"
              ><span>{{ t('games.explore') }}</span
              ><HugeiconsIcon :icon="ArrowUpRight01Icon" class="size-4" aria-hidden="true"
            /></Button>
          </div>
          <div
            class="absolute right-5 bottom-5 hidden items-center gap-3 rounded-lg bg-black/60 p-3 sm:flex"
          >
            <Badge>−{{ hero.discount }}%</Badge
            ><span class="font-semibold">{{ money(hero.price) }}</span>
          </div>
        </div>
        <div class="flex justify-center gap-2" :aria-label="t('games.banners')">
          <Button
            v-for="item in heroes"
            :key="item.id"
            :data-testid="`vue-orbit-games-slide-${item.id}`"
            :aria-label="item.name"
            :aria-pressed="slide === item.id"
            :variant="slide === item.id ? 'secondary' : 'ghost'"
            size="icon-sm"
            @click="slide = item.id"
          >
            <span
              class="size-2 rounded-full"
              :class="slide === item.id ? 'bg-primary' : 'bg-muted-foreground'"
            ></span>
          </Button>
        </div>
      </div>

      <motion.section v-bind="reveal" class="space-y-4" :aria-label="t('games.platforms')">
        <div class="flex items-center justify-between gap-3">
          <h2 class="flex items-center gap-3 text-lg font-bold">
            <span
              class="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
              ><HugeiconsIcon :icon="GiftIcon" class="size-5" aria-hidden="true" /></span
            >{{ t('games.platforms') }}
          </h2>
          <Button data-testid="vue-orbit-games-reset" variant="outline" size="sm" @click="reset">
            {{ t('games.viewAll') }}
          </Button>
        </div>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Button
            v-for="item in platforms"
            :key="item.id"
            :data-testid="`vue-orbit-games-platform-${item.id}`"
            :aria-pressed="platform === item.id"
            class="h-auto min-h-32 flex-col justify-between gap-4 py-5"
            :variant="platform === item.id ? 'secondary' : 'outline'"
            @click="platform = platform === item.id ? 'all' : item.id"
          >
            <span
              aria-hidden="true"
              class="my-auto font-extrabold text-foreground"
              :class="
                item.id === 'nintendo' || item.id === 'riot' ? 'text-xl tracking-tight' : 'text-4xl'
              "
              >{{ item.mark }}</span
            ><span class="text-xs text-foreground">{{ item.name }}</span>
          </Button>
        </div>
      </motion.section>

      <motion.section
        v-bind="reveal"
        class="space-y-4 border-t border-border pt-7"
        :aria-label="t('games.hotDeals')"
      >
        <h2 class="flex items-center gap-3 text-lg font-bold">
          <span
            class="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
            ><HugeiconsIcon :icon="FireIcon" class="size-5" aria-hidden="true" /></span
          >{{ t('games.hotDeals') }}
        </h2>
        <div class="grid gap-4 sm:grid-cols-3">
          <Button
            v-for="game in deals"
            :key="game.id"
            :data-testid="`vue-orbit-games-deal-${game.id}`"
            variant="outline"
            class="group relative h-auto overflow-hidden p-0 text-left"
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
          </Button>
        </div>
      </motion.section>

      <motion.section v-bind="reveal" class="space-y-4" :aria-label="t('games.trending')">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="flex items-center gap-3 text-lg font-bold">
            <span
              class="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
              ><HugeiconsIcon :icon="ArrowUpRight01Icon" class="size-5" aria-hidden="true" /></span
            >{{ t('games.trending') }}
          </h2>
          <p
            class="text-xs text-muted-foreground"
            data-testid="vue-orbit-games-result-count"
            role="status"
          >
            {{ t('games.results', { count: filtered.length }) }}
          </p>
        </div>
        <div data-testid="vue-orbit-games-results" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Button
            v-for="game in filtered"
            :key="game.id"
            :data-testid="`vue-orbit-games-product-${game.id}`"
            variant="outline"
            class="group h-auto flex-col items-stretch overflow-hidden p-0 text-left whitespace-normal"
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
                <span class="text-xs font-bold tracking-wider text-muted-foreground">{{
                  game.platform.toUpperCase()
                }}</span
                ><span class="flex items-center gap-2"
                  ><Badge v-if="game.discount">−{{ game.discount }}%</Badge
                  ><span class="text-xs font-semibold">{{ money(game.price) }}</span></span
                >
              </div>
            </div>
          </Button>
        </div>
        <div
          v-if="!filtered.length"
          data-testid="vue-orbit-games-empty"
          class="space-y-3 rounded-xl border border-border py-12 text-center"
        >
          <p class="text-sm text-foreground">{{ t('games.empty') }}</p>
          <Button data-testid="vue-orbit-games-clear" variant="secondary" @click="reset">{{
            t('games.clear')
          }}</Button>
        </div>
      </motion.section>

      <motion.section
        v-bind="reveal"
        class="space-y-4 border-t border-border pt-7"
        :aria-label="t('games.budget')"
      >
        <h2 class="text-lg font-bold">{{ t('games.budget') }}</h2>
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Button
            v-for="value in [5, 10, 15, 20]"
            :key="value"
            :data-testid="`vue-orbit-games-budget-${value}`"
            :aria-pressed="budget === value"
            class="h-auto flex-col py-5"
            :variant="budget === value ? 'secondary' : 'outline'"
            @click="budget = budget === value ? 0 : value"
          >
            <span class="block text-xs font-semibold tracking-widest text-muted-foreground">{{
              t('games.upTo')
            }}</span
            ><span class="text-2xl font-extrabold text-foreground sm:text-3xl">{{
              money(value)
            }}</span>
          </Button>
        </div>
      </motion.section>
      <footer
        class="flex flex-wrap justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground"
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
