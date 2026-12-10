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
import { Input } from '@/shared/ui/input'
import CinemaSeatMap from './components/CinemaSeatMap.vue'
import { movies, sessions, snacks, movieImage, ticketPrice, type Movie } from './data/catalog'

const { t, locale } = useI18n()
const { entrance, interaction } = useAppMotion()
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
    class="overflow-hidden rounded-3xl border border-white/10 bg-[#0b0c0e] bg-[radial-gradient(ellipse_at_40%_25%,#1d3550_0%,transparent_45%),radial-gradient(ellipse_at_95%_0%,#48283d_0%,transparent_45%),radial-gradient(ellipse_at_85%_100%,#194737_0%,transparent_45%)] p-5 text-zinc-100 shadow-2xl sm:p-7"
  >
    <header
      class="mb-7 flex flex-wrap items-center gap-5 lg:grid lg:grid-cols-[150px_minmax(0,1fr)_280px] lg:gap-6"
    >
      <div class="flex items-center gap-2 text-sm font-extrabold tracking-tight text-lime-300">
        <span
          class="flex size-9 -rotate-12 items-center justify-center rounded-xl bg-lime-300 text-zinc-950"
          ><HugeiconsIcon :icon="Film01Icon" class="size-6" aria-hidden="true" /></span
        >CINEMACITY
      </div>
      <div class="relative min-w-0 flex-1 basis-48">
        <HugeiconsIcon
          :icon="Search01Icon"
          class="absolute top-2.5 left-3 size-4 text-zinc-400"
          aria-hidden="true"
        /><Input
          v-model="search"
          data-testid="vue-orbit-cinema-search"
          :aria-label="t('cinema.search')"
          :placeholder="t('cinema.search')"
          class="h-9 rounded-full border-white/5 bg-white/5 pl-9 text-white placeholder:text-zinc-400 focus-visible:ring-lime-300/50"
        />
      </div>
      <p class="hidden items-center justify-end gap-2 text-xs text-zinc-400 lg:flex">
        <HugeiconsIcon :icon="Ticket01Icon" class="size-4 text-lime-300" aria-hidden="true" />{{
          t('cinema.demo')
        }}
      </p>
    </header>

    <div class="grid gap-6 lg:grid-cols-[150px_minmax(0,1fr)_280px]">
      <aside class="flex flex-col gap-6">
        <div class="hidden space-y-4 rounded-2xl border border-white/5 bg-white/5 p-4 lg:block">
          <div class="flex items-center gap-2">
            <span
              class="flex size-9 shrink-0 items-center justify-center rounded-full bg-black/40 font-bold"
              >O</span
            >
            <div>
              <p class="text-xs font-semibold">Orbit Club</p>
              <p class="text-[10px] text-zinc-400">{{ t('cinema.member') }}</p>
            </div>
          </div>
          <div>
            <p class="text-[10px] text-zinc-400">{{ t('cinema.balance') }}</p>
            <p class="text-lg font-bold text-lime-300">{{ money(56) }}</p>
          </div>
        </div>
        <nav
          :aria-label="t('cinema.navigation')"
          class="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1"
        >
          <motion.button
            v-bind="interaction"
            data-testid="vue-orbit-cinema-home"
            :aria-pressed="!favoritesOnly"
            class="flex items-center gap-2 rounded-xl px-3 py-3 text-left text-xs font-semibold focus-visible:outline-2 focus-visible:outline-lime-300"
            :class="!favoritesOnly ? 'bg-lime-300 text-zinc-950' : 'text-zinc-300 hover:bg-white/5'"
            @click="resetSearch"
            ><HugeiconsIcon :icon="Home01Icon" class="size-4" aria-hidden="true" />{{
              t('cinema.home')
            }}</motion.button
          >
          <motion.button
            v-bind="interaction"
            data-testid="vue-orbit-cinema-favorites"
            :aria-pressed="favoritesOnly"
            class="flex items-center gap-2 rounded-xl px-3 py-3 text-left text-xs font-semibold focus-visible:outline-2 focus-visible:outline-lime-300"
            :class="favoritesOnly ? 'bg-lime-300 text-zinc-950' : 'text-zinc-300 hover:bg-white/5'"
            @click="favoritesOnly = !favoritesOnly"
            ><HugeiconsIcon :icon="FavouriteIcon" class="size-4" aria-hidden="true" />{{
              t('cinema.favorites')
            }}</motion.button
          >
          <motion.button
            v-bind="interaction"
            data-testid="vue-orbit-cinema-snacks-link"
            class="flex items-center gap-2 rounded-xl px-3 py-3 text-left text-xs font-semibold text-zinc-300 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-lime-300"
            @click="snackRegion!.focus()"
            ><HugeiconsIcon
              :icon="ShoppingBag01Icon"
              class="size-4 text-lime-300"
              aria-hidden="true"
            />{{ t('cinema.snacks') }}</motion.button
          >
          <motion.button
            v-bind="interaction"
            data-testid="vue-orbit-cinema-ticket-link"
            class="flex items-center gap-2 rounded-xl px-3 py-3 text-left text-xs font-semibold text-zinc-300 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-lime-300"
            @click="ticketRegion!.focus()"
            ><HugeiconsIcon
              :icon="Ticket01Icon"
              class="size-4 text-lime-300"
              aria-hidden="true"
            />{{ t('cinema.myTicket') }}</motion.button
          >
        </nav>
        <p class="mt-auto hidden text-[10px] leading-5 text-zinc-500 lg:block">
          {{ t('cinema.sideNote') }}
        </p>
      </aside>

      <div class="min-w-0 space-y-6">
        <div
          data-testid="vue-orbit-cinema-hero"
          class="relative isolate flex h-80 items-end overflow-hidden rounded-2xl bg-emerald-950 p-5 sm:h-88"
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
            <p class="text-[10px] font-bold tracking-[0.25em] text-lime-300 uppercase">
              {{ t('cinema.spotlight') }}
            </p>
            <h1 class="max-w-sm text-2xl leading-tight font-bold tracking-tight sm:text-3xl">
              {{ movie.title }}
            </h1>
            <div class="flex flex-wrap items-center justify-between gap-3">
              <button
                data-testid="vue-orbit-cinema-favorite-toggle"
                :aria-label="t('cinema.favoriteMovie', { title: movie.title })"
                :aria-pressed="favorites.includes(movie.id)"
                class="flex size-9 items-center justify-center rounded-full border border-white/20 bg-black/40 text-lime-300 hover:bg-black/70 focus-visible:outline-2 focus-visible:outline-lime-300"
                @click="toggleFavorite"
              >
                <HugeiconsIcon :icon="FavouriteIcon" class="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        <section :aria-label="t('cinema.nowShowing')" class="space-y-3">
          <div class="flex items-center justify-between gap-3">
            <h2 class="text-sm font-semibold">{{ t('cinema.nowShowing') }}</h2>
            <p
              data-testid="vue-orbit-cinema-result-count"
              role="status"
              class="text-[10px] text-zinc-400"
            >
              {{ t('cinema.results', { count: filtered.length }) }}
            </p>
          </div>
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            <motion.button
              v-bind="interaction"
              v-for="item in filtered"
              :key="item.id"
              :data-testid="`vue-orbit-cinema-movie-${item.id}`"
              :aria-pressed="movie.id === item.id"
              class="min-w-0 overflow-hidden rounded-xl border bg-black/60 text-left focus-visible:outline-2 focus-visible:outline-lime-300"
              :class="
                movie.id === item.id ? 'border-lime-300/70' : 'border-white/5 hover:border-white/30'
              "
              @click="selectMovie(item)"
              ><img
                :src="movieImage(item.poster)"
                alt=""
                loading="lazy"
                class="aspect-[2/3] w-full object-cover"
              />
              <div class="space-y-1 p-2">
                <h3 class="truncate text-[10px] font-semibold">{{ item.title }}</h3>
                <p class="truncate text-[9px] text-zinc-400">
                  {{ t(`cinema.genres.${item.genre}`) }}
                </p>
                <p class="text-[10px] text-lime-300">
                  <span aria-hidden="true">★</span> {{ item.rating }}
                  <span class="text-zinc-500">· {{ item.duration }}</span>
                </p>
              </div></motion.button
            >
          </div>
          <div
            v-if="!filtered.length"
            data-testid="vue-orbit-cinema-empty"
            class="space-y-3 rounded-xl border border-white/10 px-4 py-8 text-center"
          >
            <p class="text-sm text-zinc-400">{{ t('cinema.empty') }}</p>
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
          class="space-y-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
        >
          <h2 class="text-sm font-semibold">{{ t('cinema.snacks') }}</h2>
          <div class="grid gap-3 sm:grid-cols-2">
            <article
              v-for="snack in snacks"
              :key="snack.id"
              :data-testid="`vue-orbit-cinema-snack-${snack.id}`"
              class="flex items-center gap-3 rounded-2xl border border-white/5 bg-black/65 p-3"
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
                    class="rounded-full bg-lime-300 text-zinc-950 hover:bg-lime-200"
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
          <button
            v-if="quantities.classic || quantities.double"
            data-testid="vue-orbit-cinema-snacks-clear"
            class="rounded-md text-[10px] text-zinc-400 underline hover:text-white focus-visible:outline-2 focus-visible:outline-lime-300"
            @click="
              quantities = { classic: 0, double: 0 };
              confirmed = false
            "
          >
            {{ t('cinema.clearCombos') }}
          </button>
        </section>
      </div>

      <div class="min-w-0 space-y-5">
        <section
          class="space-y-6 rounded-2xl border border-white/5 bg-white/5 p-4"
          :aria-label="t('cinema.session')"
        >
          <div class="space-y-1">
            <h2 class="truncate text-sm font-semibold">{{ movie.title }}</h2>
            <p class="text-[10px] text-zinc-400">
              {{ t('cinema.hall') }} Lux · {{ t('cinema.date') }}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <HugeiconsIcon
              :icon="Calendar03Icon"
              class="size-4 text-lime-300"
              aria-hidden="true"
            /><label for="cinema-session" class="sr-only">{{ t('cinema.session') }}</label
            ><select
              id="cinema-session"
              v-model="session"
              data-testid="vue-orbit-cinema-session"
              class="min-w-0 flex-1 rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-xs text-white focus-visible:outline-2 focus-visible:outline-lime-300"
              @change="
                seats = [];
                confirmed = false
              "
            >
              <option v-for="item in sessions" :key="item.id" :value="item.id">
                {{ item.time }} · {{ t('cinema.format') }}
              </option>
            </select>
          </div>
          <CinemaSeatMap :selected="seats" @toggle="toggleSeat" />
          <button
            data-testid="vue-orbit-cinema-seats-clear"
            :disabled="!seats.length"
            class="w-full rounded-lg py-1 text-[10px] text-zinc-400 underline hover:text-white focus-visible:outline-2 focus-visible:outline-lime-300 disabled:opacity-30"
            @click="
              seats = [];
              confirmed = false
            "
          >
            {{ t('cinema.clearSeats') }}
          </button>
        </section>

        <section
          ref="ticketRegion"
          tabindex="-1"
          data-testid="vue-orbit-cinema-ticket"
          :aria-label="t('cinema.myTicket')"
          class="relative isolate overflow-hidden rounded-2xl bg-black/90 p-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
        >
          <img
            :src="movieImage(movie.poster)"
            alt=""
            class="absolute inset-y-0 right-0 -z-20 h-full w-1/2 object-cover opacity-45"
          />
          <div
            class="absolute inset-0 -z-10 bg-linear-to-r from-black via-black/85 to-transparent"
          ></div>
          <div class="space-y-4">
            <div>
              <h2 class="max-w-48 text-sm leading-5 font-semibold">{{ movie.title }}</h2>
              <p class="mt-1 text-xs text-zinc-400">{{ t('cinema.date') }} · {{ time }}</p>
            </div>
            <dl class="space-y-2 text-xs">
              <div class="flex justify-between gap-3">
                <dt class="text-zinc-400">{{ t('cinema.hall') }}</dt>
                <dd>Lux</dd>
              </div>
              <div class="flex justify-between gap-3">
                <dt class="text-zinc-400">{{ t('cinema.seats') }}</dt>
                <dd data-testid="vue-orbit-cinema-selected-seats" class="max-w-40 text-right">
                  {{ seatNames || t('cinema.noSeats') }}
                </dd>
              </div>
            </dl>
            <div
              class="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-white/20 pt-4"
            >
              <p data-testid="vue-orbit-cinema-total" class="text-2xl font-bold tracking-tight">
                {{ money(total) }}
              </p>
              <Button
                data-testid="vue-orbit-cinema-book"
                :disabled="!seats.length || confirmed"
                class="rounded-full bg-lime-300 px-4 text-xs text-zinc-950 hover:bg-lime-200"
                @click="confirmed = true"
                >{{ t(confirmed ? 'cinema.reserved' : 'cinema.book') }}</Button
              >
            </div>
            <p
              v-if="confirmed"
              data-testid="vue-orbit-cinema-success"
              role="status"
              class="text-xs leading-5 text-lime-300"
            >
              {{ t('cinema.success') }}
            </p>
          </div>
        </section>
        <p class="px-1 text-[10px] leading-5 text-zinc-400">{{ t('cinema.disclaimer') }}</p>
      </div>
    </div>
  </motion.section>
</template>
