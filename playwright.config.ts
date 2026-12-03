import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Loads variables from .env (copy .env.example → .env)
dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * Exam base configuration.
 * You may adjust it (timeouts, reporters, projects…) if you justify it in SUBMISSION.md.
 * See https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['html', { open: 'never' }], ['list']],
  // Toolshop is a shared public demo whose API sometimes answers in >5 s (observed 2026-12-03).
  // Web-first assertions retry up to 10 s instead of the 5 s default; no fixed waits are added.
  expect: { timeout: 10_000 },
  use: {
    baseURL: process.env.BASE_URL ?? 'https://practicesoftwaretesting.com',
    // Toolshop exposes a data-test contract on its elements → getByTestId('x') targets [data-test="x"].
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
