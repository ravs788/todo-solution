import { defineConfig } from '@playwright/test';
import path from 'path';
import base from './playwright.config';

const enforced = process.env.PW_FLAKY_GATE_CONTROL !== 'disabled';
const mode = enforced ? 'enforced' : 'control';
const output = path.join(__dirname, 'test-results', 'flaky-gate', mode);
export default defineConfig({
  ...base,
  testDir: './runner-checks',
  // Runner checks use page.setContent only, so skip the base config's seeded-backend preflight.
  globalSetup: path.join(__dirname, 'global-setup.ts'),
  projects: [{ name: 'flaky-gate', testDir: './runner-checks' }],
  workers: 1, retries: 1, timeout: 10000, globalTimeout: 60000,
  failOnFlakyTests: enforced,
  outputDir: path.join(output, 'artifacts'),
  reporter: [['list'], ['json', { outputFile: path.join(output, 'results.json') }]],
  metadata: { purpose: 'intentional retry fault injection', enforced }
});
