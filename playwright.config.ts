import { defineConfig, devices } from '@playwright/test';

const CI = Boolean(process.env.CI);
/** Set PLAYWRIGHT_CHROME to use a browser that's already installed. */
const launchOptions = process.env.PLAYWRIGHT_CHROME ? { executablePath: process.env.PLAYWRIGHT_CHROME } : {};

/** Tests run against the finished build in dist/, so build first: npm run build */
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: 'http://localhost:4321', trace: 'on-first-retry', launchOptions },
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:4321',
    reuseExistingServer: !CI,
    // Keeps the server in the foreground when an AI agent runs the tests.
    env: { ASTRO_PREVIEW_BACKGROUND: '1' },
  },
  projects: [
    { name: 'desktop', use: devices['Desktop Chrome'] },
    { name: 'mobile', use: devices['Pixel 7'] },
  ],
});
