import '../sh-scripts/require_node.cjs';
import { defineConfig } from '@playwright/test';
import path from 'path';
import { backend, activeOnly } from './backend-config';

export default defineConfig({
  metadata: { backend, recovery: activeOnly ? 'deferred C11, excluded explicitly' : 'deferred C11, reported as fixme' },
  grepInvert: activeOnly ? /@recovery/ : undefined,
  use: { browserName: 'chromium', headless: true, channel: process.env.PW_BROWSER_CHANNEL || undefined },
  // Fail fast unless the seeded backend accepts the development accounts, then suppress
  // Node-side console.* during E2E by default (set PW_SUPPRESS_CONSOLE=false to allow logs)
  globalSetup: [path.join(__dirname, 'seeded-backend-setup.ts'), path.join(__dirname, 'global-setup.ts')],
  workers: process.env.CI ? 1 : 3,
  testDir: __dirname,
  outputDir: path.join(__dirname, 'test-results', backend),
  reporter: [
    ['list'],
    ['json', { outputFile: path.join(__dirname, 'test-results', backend, 'results.json') }],
    [
      'html',
      { outputFolder: path.join(__dirname, 'pw-html-report', backend), open: 'never' }
    ],
    [
      'junit',
      { outputFile: path.join(__dirname, 'test-results', backend, 'results.xml') }
    ]
  ],
  retries: 2,
  timeout: 60000,
  globalTimeout: 20 * 60 * 1000,
  projects: [
    { name: 'api', testDir: './api-tests', workers: 1 },
    { name: 'ui', testDir: './ui-tests' },
    { name: 'ui-mobile', testDir: './ui-tests', use: { viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, actionTimeout: 15000, navigationTimeout: 30000 } },
    { name: 'ui-tablet', testDir: './ui-tests', use: { viewport: { width: 768, height: 1024 } } },
    { name: 'ui-desktop', testDir: './ui-tests', use: { viewport: { width: 1280, height: 800 } } }
  ]
});
