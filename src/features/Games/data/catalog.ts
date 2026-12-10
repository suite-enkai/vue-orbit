// Preços fictícios de demonstração, definidos em reais (BRL).
export const games = [
  {
    id: 'blade',
    name: 'Blade & Sorcery',
    app: '629730',
    price: 13.34,
    discount: 11,
    platform: 'steam',
  },
  { id: 'hades', name: 'Hades II', app: '1145350', price: 22.74, discount: 9, platform: 'steam' },
  {
    id: 'deadzone',
    name: 'Deadzone: Rogue',
    app: '3228590',
    price: 16.79,
    discount: 16,
    platform: 'xbox',
  },
  {
    id: 'neon',
    name: 'Neon Abyss',
    app: '788100',
    price: 7.59,
    discount: 16,
    platform: 'nintendo',
  },
  {
    id: 'elden',
    name: 'ELDEN RING NIGHTREIGN',
    app: '2622380',
    price: 48.39,
    discount: 0,
    platform: 'playstation',
  },
  { id: 'ghost', name: 'Ghost Town', app: '2496180', price: 22.74, discount: 9, platform: 'steam' },
] as const
export type Game = (typeof games)[number] | (typeof deals)[number]
export const platforms = [
  { id: 'playstation', name: 'PlayStation', mark: 'PS' },
  { id: 'steam', name: 'Steam', mark: '◉' },
  { id: 'xbox', name: 'Xbox', mark: 'X' },
  { id: 'nintendo', name: 'Nintendo eShop', mark: 'Nintendo' },
  { id: 'riot', name: 'Riot Games', mark: 'RIOT' },
  { id: 'battlenet', name: 'Battle.net', mark: '✧' },
] as const
export const heroes = [
  {
    id: 'nba',
    name: 'NBA 2K24',
    app: '2338770',
    title: 'championship',
    discount: 42,
    price: 29.99,
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk 2077',
    app: '1091500',
    title: 'nightcity',
    discount: 50,
    price: 29.99,
  },
  {
    id: 'elden',
    name: 'ELDEN RING NIGHTREIGN',
    app: '2622380',
    title: 'adventure',
    discount: 20,
    price: 48.39,
  },
] as const
export const deals = [
  {
    id: 'rome',
    name: 'Total War: ROME REMASTERED',
    app: '885970',
    price: 14.99,
    discount: 50,
    platform: 'steam',
  },
  {
    id: 'daemon',
    name: 'DAEMON X MACHINA',
    app: '1167450',
    price: 23.99,
    discount: 60,
    platform: 'steam',
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk 2077',
    app: '1091500',
    price: 29.99,
    discount: 50,
    platform: 'steam',
  },
] as const
export const cover = (app: string) => `/images/games/${app}.jpg`
