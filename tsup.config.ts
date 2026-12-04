import { defineConfig } from 'tsup'

// ESM with types. The peer dependencies (axios, vue, vue-router, TanStack Query, Quasar) are never
// bundled: the app brings them, so there is one copy of each in the page.
export default defineConfig({
  entry: {
    index: 'src/index.ts',
    shared: 'src/shared.ts',
    'vue/index': 'src/vue/index.ts',
    'router/index': 'src/router/index.ts',
    'quasar/index': 'src/quasar/index.ts',
  },
  format: ['esm'],
  dts: true,
  clean: true,
  sourcemap: true,
  target: 'es2022',
  external: ['axios', 'vue', 'vue-router', '@tanstack/vue-query', 'quasar'],
})
