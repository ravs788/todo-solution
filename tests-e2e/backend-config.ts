import apiDefaults from './config.json';
import uiDefaults from '../config.json';

export const backend = process.env.E2E_BACKEND || 'csharp';
if (backend !== 'csharp') {
  throw new Error('Java is retired. Use csharp; the coexistence source is in Git at archive/java-backend.');
}
export const apiConfig = {
  ...apiDefaults,
  apiBaseUrl: process.env.E2E_API_BASE_URL || apiDefaults.apiBaseUrl
};
export const uiConfig = {
  ...uiDefaults,
  baseUrl: process.env.E2E_BASE_URL || uiDefaults.baseUrl
};
export const activeOnly = process.env.E2E_ACTIVE_ONLY === 'true';
