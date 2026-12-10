import { apiConfig } from './backend-config';
import { administrator, taskOwner } from './fixtures/accounts';
import { assertSeededBackend } from './seeded-backend-check';

// Global setup for the API/UI configuration only; the flaky-gate runner checks need no backend.
export default async function seededBackendSetup() {
  await assertSeededBackend(apiConfig.apiBaseUrl, [taskOwner, administrator]);
}
