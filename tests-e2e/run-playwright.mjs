import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (Number(process.versions.node.split('.')[0]) !== 24) {
  console.error('Playwright requires Node 24 for parity with CI. Select it with nvm use before running tests.');
  process.exit(2);
}
const child = spawn(process.execPath, [
  fileURLToPath(new URL('./node_modules/@playwright/test/cli.js', import.meta.url)),
  'test', '--headed', ...process.argv.slice(2)
], { stdio: 'inherit', cwd: fileURLToPath(new URL('.', import.meta.url)), env: process.env });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('error', error => { console.error(error.message); process.exitCode = 2; });
child.on('exit', (code, signal) => { process.exitCode = code ?? (signal === 'SIGINT' ? 130 : 143); });
