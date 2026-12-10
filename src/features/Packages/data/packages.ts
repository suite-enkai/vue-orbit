// Catálogo das dependências diretas; os textos ficam no i18n.
export const packageGroups = [
  {
    id: 'application',
    packages: [
      {
        name: 'vue',
        key: 'vue',
      },
      {
        name: 'vue-router',
        key: 'router',
      },
      {
        name: 'vue-i18n',
        key: 'i18n',
      },
    ],
  },
  {
    id: 'data',
    packages: [
      {
        name: 'pinia',
        key: 'pinia',
      },
      {
        name: '@pinia/colada',
        key: 'colada',
      },
      {
        name: '@vueuse/core',
        key: 'vueuse',
      },
      {
        name: 'zod',
        key: 'zod',
      },
    ],
  },
  {
    id: 'design',
    packages: [
      { name: 'motion-v', key: 'motion' },
      {
        name: 'tailwindcss',
        key: 'tailwind',
      },
      {
        name: '@tailwindcss/vite',
        key: 'tailwindVite',
      },
      {
        name: 'shadcn-vue',
        key: 'shadcn',
      },
      {
        name: 'reka-ui',
        key: 'reka',
      },
      {
        name: 'class-variance-authority',
        key: 'cva',
      },
      {
        name: 'clsx',
        key: 'clsx',
      },
      {
        name: 'tailwind-merge',
        key: 'tailwindMerge',
      },
      {
        name: 'tw-animate-css',
        key: 'animate',
      },
      {
        name: '@hugeicons/core-free-icons',
        key: 'icons',
      },
      {
        name: '@hugeicons/vue',
        key: 'iconsVue',
      },
    ],
  },
  {
    id: 'build',
    packages: [
      { name: 'cf', key: 'cloudflare' },
      {
        name: 'vite-plus',
        key: 'vitePlus',
      },
      {
        name: 'vite',
        key: 'vite',
      },
      {
        name: '@vitejs/plugin-vue',
        key: 'viteVue',
      },
      {
        name: 'vite-plugin-vue-devtools',
        key: 'devtools',
      },
      {
        name: 'npm-run-all2',
        key: 'runAll',
      },
      {
        name: 'jiti',
        key: 'jiti',
      },
    ],
  },
  {
    id: 'validation',
    packages: [
      {
        name: '@vue/test-utils',
        key: 'testUtils',
      },
      {
        name: '@vitest/coverage-v8',
        key: 'coverage',
      },
      {
        name: 'jsdom',
        key: 'jsdom',
      },
      {
        name: '@playwright/test',
        key: 'playwright',
      },
      {
        name: 'msw',
        key: 'msw',
      },
    ],
  },
  {
    id: 'quality',
    packages: [
      {
        name: 'vue-eslint-parser',
        key: 'vueParser',
      },
      {
        name: 'eslint-plugin-playwright',
        key: 'eslintPlaywright',
      },
    ],
  },
  {
    id: 'types',
    packages: [
      {
        name: 'typescript',
        key: 'typescript',
      },
      {
        name: 'vue-tsc',
        key: 'vueTsc',
      },
      {
        name: '@vue/tsconfig',
        key: 'vueTsconfig',
      },
      {
        name: '@tsconfig/node24',
        key: 'nodeTsconfig',
      },
      {
        name: '@types/node',
        key: 'nodeTypes',
      },
      {
        name: '@types/jsdom',
        key: 'jsdomTypes',
      },
    ],
  },
] as const
