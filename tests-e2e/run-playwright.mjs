import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import '../sh-scripts/require_node.cjs';

const env = { ...process.env };
const args = process.argv.slice(2);
if (args[0] === '--managed-api') {
  args.splice(0, 1, '--config', 'playwright.managed-api.config.ts');
  if (!env.E2E_API_BASE_URL) {
    env.PW_MANAGED_API_PORT = '18082';
    env.E2E_API_BASE_URL = `http://127.0.0.1:${env.PW_MANAGED_API_PORT}/api`;
  } else {
    delete env.PW_MANAGED_API_PORT;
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
