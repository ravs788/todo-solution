import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import '../sh-scripts/require_node.cjs';

const env = { ...process.env };
const args = process.argv.slice(2);
const managedProject = { '--managed-api': 'api', '--managed-ui': 'ui' }[args[0]];
if (managedProject === 'api' || managedProject === 'ui') {
  args.splice(0, 1, '--config', 'playwright.managed.config.ts');
  env.PW_MANAGED_PROJECT = managedProject;
  delete env.PW_MANAGED_API_PORT;
  delete env.PW_MANAGED_UI_PORT;

  if (managedProject === 'ui' && env.E2E_BASE_URL && !env.E2E_API_BASE_URL) {
    console.error('Set E2E_API_BASE_URL to the backend used by your external E2E_BASE_URL.');
    process.exit(2);
  }
  if (!env.E2E_API_BASE_URL) {
    env.PW_MANAGED_API_PORT = '18082';
    env.E2E_API_BASE_URL = `http://127.0.0.1:${env.PW_MANAGED_API_PORT}/api`;
  }
  if (managedProject === 'ui' && !env.E2E_BASE_URL) {
    env.PW_MANAGED_UI_PORT = '13000';
    env.E2E_BASE_URL = `http://127.0.0.1:${env.PW_MANAGED_UI_PORT}`;
  }
}
if (!env.CI && !env.PW_TEST_REPORTER) env.PW_TEST_REPORTER = fileURLToPath(new URL('./quality-reporter.ts', import.meta.url));
const child = spawn(process.execPath, [
  fileURLToPath(new URL('./node_modules/@playwright/test/cli.js', import.meta.url)),
  'test', ...args
], { stdio: 'inherit', cwd: fileURLToPath(new URL('.', import.meta.url)), env });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('error', error => { console.error(error.message); process.exitCode = 2; });
child.on('exit', (code, signal) => { process.exitCode = code ?? (signal === 'SIGINT' ? 130 : 143); });
