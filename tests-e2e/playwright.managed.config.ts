import { defineConfig, type TestConfig } from '@playwright/test';
import path from 'path';
import base from './playwright.config';

const project = process.env.PW_MANAGED_PROJECT;
if (project !== 'api' && project !== 'ui') {
  throw new Error('Use --managed-api or --managed-ui with the repository Playwright launcher.');
}

const backendPort = Number(process.env.PW_MANAGED_API_PORT);
const frontendPort = Number(process.env.PW_MANAGED_UI_PORT);
const reportName = `managed-${project}`;
const output = path.join(__dirname, 'test-results', reportName);
const webServer: Extract<TestConfig['webServer'], unknown[]> = [];

if (backendPort) {
  webServer.push({
    name: 'Seeded API',
    command: `dotnet run --project src/TodoBackend.Api --no-launch-profile -- --urls http://127.0.0.1:${backendPort} --DevelopmentData:Enabled=true --Database:FilePath=`,
    cwd: path.join(__dirname, '..', 'todo-backend'),
    env: { ASPNETCORE_ENVIRONMENT: 'Development', DOTNET_ENVIRONMENT: 'Development' },
    // Create a fresh in-memory schema and seed accounts before opening the listener.
    // The existing global setup then verifies both development logins.
    port: backendPort,
    reuseExistingServer: false,
    stdout: process.env.CI ? 'pipe' : 'ignore',
    timeout: 120_000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 }
  });
}

if (project === 'ui' && frontendPort) {
  const apiBase = new URL(process.env.E2E_API_BASE_URL!);
  if (!apiBase.pathname.endsWith('/api') || apiBase.search || apiBase.hash) {
    throw new Error('E2E_API_BASE_URL must end in /api for a managed frontend.');
  }
  apiBase.pathname = apiBase.pathname.slice(0, -4);
  webServer.push({
    name: 'React frontend',
    command: 'npm start',
    cwd: path.join(__dirname, '..', 'todo-frontend'),
    env: {
      PORT: String(frontendPort),
      TODO_SPA_SAME_ORIGIN: 'true',
      TODO_DEV_PROXY_TARGET: apiBase.href
    },
    port: frontendPort,
    reuseExistingServer: false,
    stdout: process.env.CI ? 'pipe' : 'ignore',
    timeout: 60_000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 }
  });
}

export default defineConfig({
  ...base,
  projects: base.projects?.filter(candidate => candidate.name === project),
  outputDir: path.join(output, 'artifacts'),
  reporter: [
    ['list'],
    ['json', { outputFile: path.join(output, 'results.json') }],
    ['junit', { outputFile: path.join(output, 'results.xml') }],
    ['html', { outputFolder: path.join(__dirname, 'pw-html-report', reportName), open: 'never' }]
  ],
  webServer
});
