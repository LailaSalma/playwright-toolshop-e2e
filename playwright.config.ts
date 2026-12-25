import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import { toolshopBaseUrl } from './config/env';

dotenv.config({ quiet: true });

const MOBILE_SPECS = '**/*.mobile.spec.ts';
const VISUAL_SPECS = '**/*.visual.spec.ts';
const A11Y_SPECS = '**/*.a11y.spec.ts';
const SPECIAL_SPECS = [MOBILE_SPECS, VISUAL_SPECS, A11Y_SPECS];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  failOnFlakyTests: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [['dot'], ['html', { open: 'never' }], ['junit', { outputFile: 'test-results/junit.xml' }]]
    : [['list'], ['html', { open: 'never' }]],
  use: {
    actionTimeout: 10_000,
    baseURL: toolshopBaseUrl(),
    testIdAttribute: 'data-test',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
  },

  projects: [
    {
      name: 'toolshop-setup',
      testMatch: '**/tests/*.setup.ts',
    },
    {
      name: 'chromium',
      testIgnore: SPECIAL_SPECS,
      use: {
        ...devices['Desktop Chrome'],
        storageState: 'playwright/.auth/customer.json',
      },
      dependencies: ['toolshop-setup'],
    },
    {
      name: 'firefox',
      testIgnore: SPECIAL_SPECS,
      use: {
        ...devices['Desktop Firefox'],
        storageState: 'playwright/.auth/customer.json',
      },
      dependencies: ['toolshop-setup'],
    },
    {
      name: 'webkit',
      testIgnore: SPECIAL_SPECS,
      use: {
        ...devices['Desktop Safari'],
        storageState: 'playwright/.auth/customer.json',
      },
      dependencies: ['toolshop-setup'],
    },
    {
      name: 'mobile-chrome',
      testMatch: MOBILE_SPECS,
      use: {
        ...devices['Pixel 7'],
        storageState: 'playwright/.auth/customer.json',
      },
      dependencies: ['toolshop-setup'],
    },
    {
      name: 'mobile-safari',
      testMatch: MOBILE_SPECS,
      use: {
        ...devices['iPhone 15'],
        storageState: 'playwright/.auth/customer.json',
      },
      dependencies: ['toolshop-setup'],
    },
    {
      name: 'visual',
      testMatch: VISUAL_SPECS,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'accessibility',
      testMatch: A11Y_SPECS,
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});