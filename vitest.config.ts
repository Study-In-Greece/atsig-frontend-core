import { fileURLToPath } from 'node:url'

import { defineConfig } from 'vitest/config'

const src = (path: string) => fileURLToPath(new URL(`./src/${path}`, import.meta.url))

// Pure logic only: no browser, no network (like the tests of atsig-common). The core
// imports itself by name where the components of `src/ui` need it: in the tests that is
// the source, not a build.
export default defineConfig({
  resolve: {
    alias: [
      { find: /^@atsig\/frontend-core\/shared$/, replacement: src('shared.ts') },
      { find: /^@atsig\/frontend-core\/vue$/, replacement: src('vue/index.ts') },
      { find: /^@atsig\/frontend-core\/router$/, replacement: src('router/index.ts') },
      { find: /^@atsig\/frontend-core\/quasar$/, replacement: src('quasar/index.ts') },
      { find: /^@atsig\/frontend-core$/, replacement: src('index.ts') },
    ],
  },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
})
