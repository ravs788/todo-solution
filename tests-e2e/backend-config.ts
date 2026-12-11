import defaults from './config.json';

export const backend = process.env.E2E_BACKEND || 'csharp';
if (backend !== 'csharp') {
  throw new Error('Unsupported backend. Use csharp.');
}
export const apiConfig = {
  ...defaults,
  apiBaseUrl: process.env.E2E_API_BASE_URL || defaults.apiBaseUrl
};
export const uiConfig = {
  baseUrl: process.env.E2E_BASE_URL || defaults.baseUrl
};
export const activeOnly = process.env.E2E_ACTIVE_ONLY === 'true';
