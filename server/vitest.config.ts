import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    // Test values, set before src/config/env.ts validates them.
    // These tests never touch a real database.
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
      JWT_SECRET: 'test-secret-that-is-definitely-at-least-32-chars',
      CLIENT_URL: 'http://localhost:5173',
    },
  },
});
