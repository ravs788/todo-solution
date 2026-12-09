import apiDefaults from './config.json';
import uiDefaults from '../config.json';

export const backend = process.env.E2E_BACKEND || 'java';
if (!['java', 'csharp'].includes(backend)) {
  throw new Error('E2E_BACKEND must be java or csharp');
}
export const apiConfig = {
  ...apiDefaults,
  apiBaseUrl: process.env.E2E_API_BASE_URL ||
    (backend === 'csharp' ? 'http://localhost:8082/api' : apiDefaults.apiBaseUrl)
};
export const uiConfig = {
  ...uiDefaults,
  baseUrl: process.env.E2E_BASE_URL || uiDefaults.baseUrl
};
export const activeOnly = process.env.E2E_ACTIVE_ONLY === 'true';
if (activeOnly && backend !== 'csharp') {
  throw new Error('E2E_ACTIVE_ONLY is only defined for the C# preview');
}
