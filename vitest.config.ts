import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    // Playwright specs (*.spec.ts) run through `playwright test`, not vitest.
    exclude: ['**/node_modules/**', '**/e2e/**', 'tests/fixtures/**'],
    testTimeout: 120_000,
  },
});
