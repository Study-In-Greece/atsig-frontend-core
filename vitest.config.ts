import { defineConfig } from 'vitest/config'

// Pure logic only: no browser, no network (like the tests of atsig-common)
export default defineConfig({
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
})
