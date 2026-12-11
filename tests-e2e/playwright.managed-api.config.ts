import { defineConfig } from '@playwright/test';
import path from 'path';
import base from './playwright.config';

const port = process.env.PW_MANAGED_API_PORT === '18082' ? 18082 : undefined;
const output = path.join(__dirname, 'test-results', 'managed-api');

export default defineConfig({
  ...base,
  projects: base.projects?.filter(project => project.name === 'api'),
  outputDir: path.join(output, 'artifacts'),
  reporter: [
    ['list'],
    ['json', { outputFile: path.join(output, 'results.json') }],
    ['junit', { outputFile: path.join(output, 'results.xml') }],
    ['html', { outputFolder: path.join(__dirname, 'pw-html-report', 'managed-api'), open: 'never' }]
  ],
  webServer: port === undefined ? undefined : {
    name: 'Seeded API',
    command: `dotnet run --project src/TodoBackend.Api --no-launch-profile -- --urls http://127.0.0.1:${port} --DevelopmentData:Enabled=true`,
    cwd: path.join(__dirname, '..', 'todo-backend'),
    env: { ASPNETCORE_ENVIRONMENT: 'Development', DOTNET_ENVIRONMENT: 'Development' },
    // Startup creates the schema and seeds accounts before opening the listener.
    // The existing global setup then verifies both development logins.
    port,
    reuseExistingServer: false,
    timeout: 120_000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 }
  }
});
