// Catálogo, horários, ocupação e preços fictícios para a demonstração.
export const movies = [
  {
    id: 'mavka',
    title: 'Mavka: The Forest Song',
    genre: 'fantasy',
    duration: '99 min',
    rating: '7.3',
    poster: 'mavka.jpg',
    backdrop: 'mavka.jpg',
  },
  {
    id: 'shazam',
    title: 'Shazam! Fury of the Gods',
    genre: 'action',
    duration: '130 min',
    rating: '6.5',
    poster: 'shazam.jpg',
    backdrop: 'shazam.jpg',
  },
  {
    id: 'scream',
    title: 'Scream VI',
    genre: 'horror',
    duration: '123 min',
    rating: '7.0',
    poster: 'scream.jpg',
    backdrop: 'scream.jpg',
  },
  {
    id: 'avatar',
    title: 'Avatar: The Way of Water',
    genre: 'adventure',
    duration: '192 min',
    rating: '7.6',
    poster: 'avatar.jpg',
    backdrop: 'avatar.jpg',
  },
  {
    id: 'interstellar',
    title: 'Interstellar',
    genre: 'scifi',
    duration: '169 min',
    rating: '8.4',
    poster: 'interstellar.jpg',
    backdrop: 'interstellar.jpg',
  },
] as const
export type Movie = (typeof movies)[number]
export const sessions = [
  { id: 'morning', time: '10:30' },
  { id: 'afternoon', time: '14:00' },
  { id: 'evening', time: '19:30' },
] as const
export const snacks = [
  { id: 'classic', price: 22, emoji: '🥤', description: 'classic' },
  { id: 'double', price: 28, emoji: '🍫', description: 'double' },
] as const
export const rows = ['a', 'b', 'c'] as const
export const occupiedSeats = ['a2', 'a5', 'b3', 'c1', 'c6', 'c7']
export const ticketPrice = 26
export const movieImage = (path: string) => `/images/cinema/${path}`
