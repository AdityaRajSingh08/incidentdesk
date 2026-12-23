import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    setupFiles: ['./tests/setup.js'],
    // Test files share one database, so they run one after another.
    fileParallelism: false,
  },
});
