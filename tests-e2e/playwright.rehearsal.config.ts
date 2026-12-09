import { defineConfig } from '@playwright/test';
import { backend } from './backend-config';
const phase = process.env.E2E_REHEARSAL_PHASE;
if (!['java-start', 'csharp', 'java-rollback'].includes(phase || '')) {
  throw new Error('Set E2E_REHEARSAL_PHASE to java-start, csharp, or java-rollback');
}
export default defineConfig({
  testDir: './migration-tests',
  workers: 1, retries: 0, timeout: 60000,
  metadata: { backend, phase },
  use: { channel: process.env.PW_BROWSER_CHANNEL || undefined, headless: false },
  outputDir: `./test-results/rehearsal/${phase}`,
  reporter: [['list'], ['junit', { outputFile: `./test-results/rehearsal/${phase}/results.xml` }]]
});
