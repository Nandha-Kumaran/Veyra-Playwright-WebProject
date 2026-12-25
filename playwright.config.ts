import { defineConfig, devices } from '@playwright/test';
import path from 'node:path';

/**
 * Nivrelo Playwright demo — test runner configuration.
 * Author: Nandha Kumar, Founder, Nivrelo.
 */
export const STORAGE_STATE = path.join(__dirname, '.auth/standard-user.json');

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  workers: isCI ? 4 : undefined,
  timeout: 30_000,
  expect: { timeout: 7_000 },

  // Locally: a browsable HTML report. In CI: one blob per matrix job,
  // merged into a single HTML report by the workflow's `report` job.
  reporter: isCI
    ? [['blob'], ['github'], ['list']]
    : [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],

  use: {
    baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
    // Swag Labs exposes stable `data-test` hooks, so getByTestId() maps onto them.
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },

  projects: [
    // Logs in once through the UI and saves the session for every other test.
    { name: 'setup', testMatch: /.*\.setup\.ts/ },

    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
      grepInvert: /@a11y/, // axe results are engine-independent; scan once in Chromium
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
      grepInvert: /@a11y/, // axe results are engine-independent; scan once in Chromium
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
      grep: /@smoke/,
    },
  ],
});
