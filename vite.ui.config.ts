import vue from '@vitejs/plugin-vue'
import { quasar } from '@quasar/vite-plugin'
import { defineConfig } from 'vite'

// The components of the core (`src/ui`): ES modules and one CSS file. The `q-*`
// components of the templates become imports from 'quasar' (the plugin), so the app
// tree-shakes Quasar as it does for its own pages. Nothing the app brings is bundled
// (one copy of vue, quasar and the core itself in the page).
export default defineConfig({
  plugins: [vue(), quasar({ autoImportComponentCase: 'kebab' })],
  build: {
    outDir: 'dist/ui',
    emptyOutDir: true,
    target: 'es2022',
    sourcemap: true,
    cssCodeSplit: false,
    lib: {
      entry: 'src/ui/index.ts',
      formats: ['es'],
      fileName: () => 'index.js',
      cssFileName: 'style',
    },
    rollupOptions: {
      // The core itself is not bundled either: the app has one copy of `ApiError` and the rest
      external: [
        'vue',
        'vue-router',
        'quasar',
        '@tanstack/vue-query',
        'axios',
        /^quasar\//,
        /^@atsig\/frontend-core(\/|$)/,
      ],
    },
  },
})
