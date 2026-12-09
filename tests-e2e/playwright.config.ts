import { defineConfig } from '@playwright/test';
import path from 'path';
import { backend, activeOnly } from './backend-config';

export default defineConfig({
  metadata: { backend, recovery: activeOnly ? 'deferred C11, excluded explicitly' : 'included' },
  grepInvert: activeOnly ? /@recovery/ : undefined,
  use: { channel: process.env.PW_BROWSER_CHANNEL || undefined },
  // Suppress Node-side console.* during E2E by default (set PW_SUPPRESS_CONSOLE=false to allow logs)
  globalSetup: path.join(__dirname, 'global-setup.ts'),
  workers: process.env.CI ? 1 : 3,
  testDir: path.join(__dirname, 'tests'),
  outputDir: path.join(__dirname, 'test-results', backend),
  reporter: [
    ['list'],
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
  // webServer: [
  //   {
  //     command: 'cmd /c "cd ..\\todo-backend && mvn -q spring-boot:run -Dspring.profiles.active=h2"',
  //     port: 8081,
  //     reuseExistingServer: true,
  //     timeout: 180000
  //   },
  //   {
  //     command: 'cmd /c "cd ..\\todo-frontend && npm start"',
  //     port: 3000,
  //     reuseExistingServer: true,
  //     timeout: 180000
  //   }
  // ],
  projects: process.env.CI
    ? [
        {
          name: 'chromium',
          use: {
            browserName: 'chromium',
            trace: 'on',
            screenshot: 'only-on-failure',
            video: 'retry-with-video',
            headless: true // Default headless; pass --headed to override
          }
        },
        { name: 'firefox', use: { browserName: 'firefox' } },
        { name: 'api', testDir: './api-tests', use: {}, workers: 1 },
        { name: 'ui', testDir: './ui-tests', use: {} },
        { name: 'ui-mobile', testDir: './ui-tests', use: { browserName: 'chromium', viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, actionTimeout: 10000, navigationTimeout: 30000 } },
        { name: 'ui-tablet', testDir: './ui-tests', use: { browserName: 'chromium', viewport: { width: 768, height: 1024 } } },
        { name: 'ui-desktop', testDir: './ui-tests', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } } }
      ]
    : [
        {
          name: 'chromium',
          use: {
            browserName: 'chromium',
            trace: 'on',
            screenshot: 'only-on-failure',
            video: 'retry-with-video',
            headless: true // Default headless; pass --headed to override
          }
        },
        {
          name: 'firefox',
          use: {
            browserName: 'firefox',
            trace: 'on',
            screenshot: 'only-on-failure',
            video: 'retry-with-video'
          }
        },
        {
          name: 'webkit',
          use: {
            browserName: 'webkit',
            trace: 'on',
            screenshot: 'only-on-failure',
            video: 'retry-with-video'
          }
        },
        { name: 'api', testDir: './api-tests', use: {}, workers: 1 },
        { name: 'ui', testDir: './ui-tests', use: {} },
        { name: 'ui-mobile', testDir: './ui-tests', use: { browserName: 'chromium', viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, actionTimeout: 15000, navigationTimeout: 30000 } },
        { name: 'ui-tablet', testDir: './ui-tests', use: { browserName: 'chromium', viewport: { width: 768, height: 1024 } } },
        { name: 'ui-desktop', testDir: './ui-tests', use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } } }
      ]
});
