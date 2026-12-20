<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { motion } from 'motion-v'
import { useI18n } from 'vue-i18n'
import { HugeiconsIcon } from '@hugeicons/vue'
import {
  Film01Icon,
  Home01Icon,
  FavouriteIcon,
  Ticket01Icon,
  Search01Icon,
  Calendar03Icon,
  ShoppingBag01Icon,
} from '@hugeicons/core-free-icons'
import { useAppMotion } from '@/shared/composables/useAppMotion'
import { Button } from '@/shared/ui/button'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/shared/ui/select'
import { Input } from '@/shared/ui/input'
import CinemaSeatMap from './components/CinemaSeatMap.vue'
import { movies, sessions, snacks, movieImage, ticketPrice, type Movie } from './data/catalog'

const { t, locale } = useI18n()
const { entrance } = useAppMotion()
const search = ref('')
const favoritesOnly = ref(false)
const favorites = ref<string[]>([])
const movie = ref<Movie>(movies[0])
const session = ref('morning')
const seats = ref(['b7', 'b8'])
const quantities = ref({ classic: 0, double: 0 })
const confirmed = ref(false)
const snackRegion = useTemplateRef<HTMLElement>('snackRegion')
const ticketRegion = useTemplateRef<HTMLElement>('ticketRegion')
const filtered = computed(() =>
  movies.filter(
    (item) =>
      item.title.toLowerCase().includes(search.value.trim().toLowerCase()) &&
      (!favoritesOnly.value || favorites.value.includes(item.id)),
  ),
)
const time = computed(() => sessions.find((item) => item.id === session.value)!.time)
const total = computed(
  () =>
    seats.value.length * ticketPrice +
    snacks.reduce((sum, snack) => sum + quantities.value[snack.id] * snack.price, 0),
)
const seatNames = computed(() => seats.value.map((seat) => seat.toUpperCase()).join(', '))
const money = (amount: number) =>
  new Intl.NumberFormat(locale.value, { style: 'currency', currency: 'BRL' }).format(amount)
function selectMovie(item: Movie) {
  if (movie.value.id === item.id) return
  movie.value = item
  seats.value = []
  confirmed.value = false
}
function toggleSeat(seat: string) {
  seats.value = seats.value.includes(seat)
    ? seats.value.filter((item) => item !== seat)
    : [...seats.value, seat]
  confirmed.value = false
}
function toggleFavorite() {
  const id = movie.value.id
  favorites.value = favorites.value.includes(id)
    ? favorites.value.filter((item) => item !== id)
    : [...favorites.value, id]
}
function addSnack(id: 'classic' | 'double') {
  quantities.value[id]++
  confirmed.value = false
}
function resetSearch() {
  search.value = ''
  favoritesOnly.value = false
}
</script>

<template>
  <motion.section
    v-bind="entrance"
    data-testid="vue-orbit-cinema-page"
    class="overflow-hidden rounded-2xl border bg-background p-5 text-foreground sm:p-7"
  >
    <header
      class="mb-7 flex flex-wrap items-center gap-5 lg:grid lg:grid-cols-[150px_minmax(0,1fr)_280px] lg:gap-6"
    >
      <div class="flex items-center gap-2 text-sm font-extrabold tracking-tight text-primary">
        <span
          class="flex size-9 -rotate-12 items-center justify-center rounded-xl bg-primary text-primary-foreground"
          ><HugeiconsIcon :icon="Film01Icon" class="size-6" aria-hidden="true" /></span
        >CINEMACITY
      </div>
      <div class="relative min-w-0 flex-1 basis-48">
        <HugeiconsIcon
          :icon="Search01Icon"
          class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 size-4 text-muted-foreground"
          aria-hidden="true"
        /><Input
          v-model="search"
          data-testid="vue-orbit-cinema-search"
          :aria-label="t('cinema.search')"
          :placeholder="t('cinema.search')"
          class="pl-9"
        />
      </div>
      <p class="hidden items-center justify-end gap-2 text-xs text-muted-foreground lg:flex">
        <HugeiconsIcon :icon="Ticket01Icon" class="size-4 text-primary" aria-hidden="true" />{{
          t('cinema.demo')
        }}
      </p>
    </header>

    <div class="grid gap-6 lg:grid-cols-[150px_minmax(0,1fr)_280px]">
      <aside class="flex flex-col gap-6">
        <div class="hidden space-y-4 rounded-2xl border border-border bg-muted p-4 lg:block">
          <div class="flex items-center gap-2">
            <span
              class="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted font-bold"
              >O</span
            >
            <div>
              <p class="text-xs font-semibold">Orbit Club</p>
              <p class="text-xs text-muted-foreground">{{ t('cinema.member') }}</p>
            </div>
          </div>
          <div>
            <p class="text-xs text-muted-foreground">{{ t('cinema.balance') }}</p>
            <p class="text-lg font-bold text-primary">{{ money(56) }}</p>
          </div>
        </div>
        <nav
          :aria-label="t('cinema.navigation')"
          class="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1"
        >
          <Button
            data-testid="vue-orbit-cinema-home"
            :variant="!favoritesOnly ? 'secondary' : 'ghost'"
            :aria-pressed="!favoritesOnly"
            class="h-auto min-h-8 justify-start whitespace-normal text-left"
            @click="resetSearch"
            ><HugeiconsIcon :icon="Home01Icon" class="size-4" aria-hidden="true" />{{
              t('cinema.home')
            }}</Button
          >
          <Button
            data-testid="vue-orbit-cinema-favorites"
            :variant="favoritesOnly ? 'secondary' : 'ghost'"
            :aria-pressed="favoritesOnly"
            class="h-auto min-h-8 justify-start whitespace-normal text-left"
            @click="favoritesOnly = !favoritesOnly"
            ><HugeiconsIcon :icon="FavouriteIcon" class="size-4" aria-hidden="true" />{{
              t('cinema.favorites')
            }}</Button
          >
          <Button
            data-testid="vue-orbit-cinema-snacks-link"
            variant="ghost"
            class="h-auto min-h-8 justify-start whitespace-normal text-left"
            @click="snackRegion!.focus()"
            ><HugeiconsIcon
              :icon="ShoppingBag01Icon"
              class="size-4 text-primary"
              aria-hidden="true"
            />{{ t('cinema.snacks') }}</Button
          >
          <Button
            data-testid="vue-orbit-cinema-ticket-link"
            variant="ghost"
            class="h-auto min-h-8 justify-start whitespace-normal text-left"
            @click="ticketRegion!.focus()"
            ><HugeiconsIcon :icon="Ticket01Icon" class="size-4 text-primary" aria-hidden="true" />{{
              t('cinema.myTicket')
            }}</Button
          >
        </nav>
        <p class="mt-auto hidden text-xs leading-5 text-muted-foreground lg:block">
          {{ t('cinema.sideNote') }}
        </p>
      </aside>

      <div class="min-w-0 space-y-6">
        <div
          data-testid="vue-orbit-cinema-hero"
          class="relative isolate flex h-80 items-end overflow-hidden rounded-2xl bg-muted p-5 text-white sm:h-88"
        >
          <motion.img
            :key="movie.id"
            v-bind="entrance"
            :src="movieImage(movie.backdrop)"
            alt=""
            class="absolute inset-0 -z-20 size-full object-cover object-[center_35%]"
            fetchpriority="high"
          />
          <div
            class="absolute inset-0 -z-10 bg-linear-to-t from-black/95 via-black/10 to-transparent"
          ></div>
          <div class="w-full space-y-3">
            <p class="text-xs font-bold tracking-wide text-white/80 uppercase">
              {{ t('cinema.spotlight') }}
            </p>
            <h1 class="max-w-sm text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
              {{ movie.title }}
            </h1>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <Button
                data-testid="vue-orbit-cinema-favorite-toggle"
                :aria-label="t('cinema.favoriteMovie', { title: movie.title })"
                :aria-pressed="favorites.includes(movie.id)"
                variant="secondary"
                size="icon"
                @click="toggleFavorite"
              >
                <HugeiconsIcon :icon="FavouriteIcon" class="size-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>

        <section :aria-label="t('cinema.nowShowing')" class="space-y-3">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-sm font-semibold">{{ t('cinema.nowShowing') }}</h2>
            <p
              data-testid="vue-orbit-cinema-result-count"
              role="status"
              class="text-xs text-muted-foreground"
            >
              {{ t('cinema.results', { count: filtered.length }) }}
            </p>
          </div>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            <Button
              v-for="item in filtered"
              :key="item.id"
              :data-testid="`vue-orbit-cinema-movie-${item.id}`"
              :aria-pressed="movie.id === item.id"
              class="h-auto min-w-0 flex-col items-stretch overflow-hidden p-0 text-left whitespace-normal"
              :variant="movie.id === item.id ? 'secondary' : 'outline'"
              @click="selectMovie(item)"
              ><img
                :src="movieImage(item.poster)"
                alt=""
                loading="lazy"
                class="aspect-[2/3] w-full object-cover"
              />
              <div class="space-y-1 p-2">
                <h3 class="truncate text-xs font-semibold">{{ item.title }}</h3>
                <p class="truncate text-xs text-muted-foreground">
                  {{ t(`cinema.genres.${item.genre}`) }}
                </p>
                <p class="text-xs text-primary">
                  <span aria-hidden="true">★</span> {{ item.rating }}
                  <span class="text-muted-foreground">· {{ item.duration }}</span>
                </p>
              </div></Button
            >
          </div>
          <div
            v-if="!filtered.length"
            data-testid="vue-orbit-cinema-empty"
            class="space-y-3 rounded-xl border border-border px-4 py-8 text-center"
          >
            <p class="text-sm text-muted-foreground">{{ t('cinema.empty') }}</p>
            <Button data-testid="vue-orbit-cinema-clear" variant="secondary" @click="resetSearch">{{
              t('cinema.clear')
            }}</Button>
          </div>
        </section>

        <section
          ref="snackRegion"
          tabindex="-1"
          data-testid="vue-orbit-cinema-snacks"
          :aria-label="t('cinema.snacks')"
          class="space-y-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <h2 class="text-sm font-semibold">{{ t('cinema.snacks') }}</h2>
          <div class="grid gap-3 sm:grid-cols-2">
            <article
              v-for="snack in snacks"
              :key="snack.id"
              :data-testid="`vue-orbit-cinema-snack-${snack.id}`"
              class="flex items-center gap-3 rounded-2xl border border-border bg-card p-3"
            >
              <div aria-hidden="true" class="flex shrink-0 items-end -space-x-6">
                <span class="text-5xl">🍿</span><span class="text-4xl">{{ snack.emoji }}</span>
              </div>
              <div class="min-w-0 flex-1 space-y-2">
                <h3 class="text-xs font-medium">{{ t(`cinema.combos.${snack.description}`) }}</h3>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-semibold">{{ money(snack.price) }}</span
                  ><Button
                    :data-testid="`vue-orbit-cinema-snack-add-${snack.id}`"
                    :aria-label="
                      t('cinema.addCombo', { name: t(`cinema.combos.${snack.description}`) })
                    "
                    size="xs"
                    @click="addSnack(snack.id)"
                    >{{ t('cinema.add')
                    }}<span
                      v-if="quantities[snack.id]"
                      :data-testid="`vue-orbit-cinema-snack-count-${snack.id}`"
                      >({{ quantities[snack.id] }})</span
                    ></Button
                  >
                </div>
              </div>
            </article>
          </div>
          <Button
            v-if="quantities.classic || quantities.double"
            data-testid="vue-orbit-cinema-snacks-clear"
            variant="link"
            size="sm"
            @click="
              quantities = { classic: 0, double: 0 };
              confirmed = false
            "
          >
            {{ t('cinema.clearCombos') }}
          </Button>
        </section>
      </div>

      <div class="min-w-0 space-y-5">
        <section
          class="space-y-6 rounded-2xl border border-border bg-muted p-4"
          :aria-label="t('cinema.session')"
        >
          <div class="space-y-1">
            <h2 class="truncate text-sm font-semibold">{{ movie.title }}</h2>
            <p class="text-xs text-muted-foreground">
              {{ t('cinema.hall') }} Lux · {{ t('cinema.date') }}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <HugeiconsIcon :icon="Calendar03Icon" class="size-4 text-primary" aria-hidden="true" />
            <Select
              v-model="session"
              @update:model-value="
                seats = [];
                confirmed = false
              "
            >
              <SelectTrigger
                data-testid="vue-orbit-cinema-session"
                :aria-label="t('cinema.session')"
                class="min-w-0 flex-1"
                ><SelectValue
              /></SelectTrigger>
              <SelectContent data-testid="vue-orbit-cinema-session-menu">
                <SelectItem
                  v-for="item in sessions"
                  :key="item.id"
                  :value="item.id"
                  :data-testid="`vue-orbit-cinema-session-option-${item.id}`"
                  >{{ item.time }} · {{ t('cinema.format') }}</SelectItem
                >
              </SelectContent>
            </Select>
          </div>
          <CinemaSeatMap :selected="seats" @toggle="toggleSeat" />
          <Button
            data-testid="vue-orbit-cinema-seats-clear"
            :disabled="!seats.length"
            variant="ghost"
            size="sm"
            class="w-full"
            @click="
              seats = [];
              confirmed = false
            "
          >
            {{ t('cinema.clearSeats') }}
          </Button>
        </section>

        <section
          ref="ticketRegion"
          tabindex="-1"
          data-testid="vue-orbit-cinema-ticket"
          :aria-label="t('cinema.myTicket')"
          class="relative isolate overflow-hidden rounded-2xl border bg-card text-card-foreground p-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        >
          <div class="space-y-4">
            <div>
              <h2 class="max-w-48 text-sm leading-5 font-semibold">{{ movie.title }}</h2>
              <p class="mt-1 text-xs text-muted-foreground">{{ t('cinema.date') }} · {{ time }}</p>
            </div>
            <dl class="space-y-2 text-xs">
              <div class="flex justify-between gap-3">
                <dt class="text-muted-foreground">{{ t('cinema.hall') }}</dt>
                <dd>Lux</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-muted-foreground">{{ t('cinema.seats') }}</dt>
                <dd data-testid="vue-orbit-cinema-selected-seats" class="max-w-40 text-right">
                  {{ seatNames || t('cinema.noSeats') }}
                </dd>
              </div>
            </dl>
            <div
              class="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-border pt-4"
            >
              <p data-testid="vue-orbit-cinema-total" class="text-2xl font-bold tracking-tight">
                {{ money(total) }}
              </p>
              <Button
                data-testid="vue-orbit-cinema-book"
                :disabled="!seats.length || confirmed"
                @click="confirmed = true"
                >{{ t(confirmed ? 'cinema.reserved' : 'cinema.book') }}</Button
              >
            </div>
            <p
              v-if="confirmed"
              data-testid="vue-orbit-cinema-success"
              role="status"
              class="text-xs leading-5 text-primary"
            >
              {{ t('cinema.success') }}
            </p>
          </div>
        </section>
        <p class="px-1 text-xs leading-5 text-muted-foreground">{{ t('cinema.disclaimer') }}</p>
      </div>
    </div>
  </motion.section>
</template>
