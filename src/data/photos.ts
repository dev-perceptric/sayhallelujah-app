/** Film-style photos made for SayHallelujah (FLUX.2 Turbo and Seedream 4.5). */
export const photos = {
  heroClose: require('@/assets/photos/hero-close.webp'),
  meadow: require('@/assets/photos/meadow.webp'),
  ocean: require('@/assets/photos/ocean.webp'),
  grass: require('@/assets/photos/grass.webp'),
  window: require('@/assets/photos/window.webp'),
  pines: require('@/assets/photos/pines.webp'),
  rose: require('@/assets/photos/rose.webp'),
  dusk: require('@/assets/photos/dusk.webp'),
  candle: require('@/assets/photos/candle.webp'),
  lake: require('@/assets/photos/lake.webp'),
  nightLake: require('@/assets/photos/night-lake.webp'),
  night: require('@/assets/photos/night.webp'),
  bible: require('@/assets/photos/bible.webp'),
  hill: require('@/assets/photos/hill.webp'),
  coffee: require('@/assets/photos/coffee.webp'),
  walk: require('@/assets/photos/walk.webp'),
  prayWindow: require('@/assets/photos/pray-window.webp'),
  path: require('@/assets/photos/path.webp'),
  waves: require('@/assets/photos/waves.webp'),
  hands: require('@/assets/photos/hands.webp'),
  headphones: require('@/assets/photos/headphones.webp'),
  group: require('@/assets/photos/group.webp'),
  bench: require('@/assets/photos/bench.webp'),
} as const;

export type PhotoKey = keyof typeof photos;
