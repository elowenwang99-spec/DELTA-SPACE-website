import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  workers: 1,
  timeout: 60000,
  use: { baseURL: 'http://127.0.0.1:3267', channel: process.env.CI ? undefined : 'chrome' },
  webServer: {
    command: 'npm run start -- -p 3267',
    url: 'http://127.0.0.1:3267/events',
    timeout: 120000,
  },
});
