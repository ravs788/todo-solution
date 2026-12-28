import { randomUUID } from 'node:crypto';
import { expect, test, type APIRequestContext } from '@playwright/test';
import { apiConfig, uiConfig } from '../backend-config';
import { taskOwner } from '../fixtures/accounts';
import { LoginPage } from '../pages/LoginPage';

test.use({ actionTimeout: 10_000 });

const api = apiConfig.apiBaseUrl;
let cleanup: { headers: { Authorization: string }; templateName: string; draftTitle: string; sourceId: number } | undefined;

async function deleteFixture(request: APIRequestContext, url: string, headers: { Authorization: string }) {
  const status = await request.delete(url, { headers, timeout: 5_000 })
    .then(result => result.status(), () => undefined);
  expect.soft(status, `Clean up ${new URL(url).pathname}`).toBe(204);
}

async function deleteOwnedMatches(
  request: APIRequestContext,
  url: string,
  headers: { Authorization: string },
  matches: (item: { id: number; name?: string; title?: string }) => boolean
) {
  const response = await request.get(url, { headers, timeout: 5_000 }).catch(() => undefined);
  expect.soft(response?.status(), `List fixtures for ${new URL(url).pathname}`).toBe(200);
  if (!response?.ok()) return;
  const items: { id: number; name?: string; title?: string }[] = await response.json();
  await Promise.all(items.filter(matches).map(item => deleteFixture(request, `${url}/${item.id}`, headers)));
}

test.afterEach(async ({ request }) => {
  const owned = cleanup;
  cleanup = undefined;
  if (!owned) return;
  await Promise.all([
    deleteOwnedMatches(request, `${api}/todo-templates`, owned.headers, template => template.name === owned.templateName),
    deleteOwnedMatches(request, `${api}/todos`, owned.headers, todo => todo.title === owned.draftTitle),
    deleteFixture(request, `${api}/todos/${owned.sourceId}`, owned.headers)
  ]);
});

test('save, apply, edit and delete a private Todo template', { tag: '@regression' }, async ({ page, request }) => {
  const suffix = randomUUID();
  const name = `Release checklist ${suffix}`;
  const title = `Prepare release ${suffix}`;
  const draftTitle = `Prepare next release ${suffix}`;
  const response = await request.post(`${api}/auth/login`, { data: taskOwner });
  expect(response.status()).toBe(200);
  const headers = { Authorization: `Bearer ${await response.text()}` };
  const seed = await request.post(`${api}/todos`, {
    headers,
    data: {
      title, activityType: 'definite', priority: 'HIGH', tags: ['release'], completed: true,
      startDate: '2025-01-01T10:00:00Z', endDate: '2025-01-02T10:00:00Z', reminderAt: '2099-01-01T10:00:00Z'
    }
  });
  expect(seed.status()).toBe(200);
  const source = await seed.json();
  cleanup = { headers, templateName: name, draftTitle, sourceId: source.id };
  const sourceBefore = await request.get(`${api}/todos/${source.id}`, { headers });
  expect(sourceBefore.status()).toBe(200);
  const storedSource = await sourceBefore.json();
  const login = new LoginPage(page, uiConfig.baseUrl);
  await login.goto();
  expect(await login.login(taskOwner.username, taskOwner.password)).toBe(true);
  await page.goto(`${uiConfig.baseUrl}/todo/${source.id}`);
  await page.getByRole('button', { name: 'Save as template' }).click();
  await page.getByLabel('Template name').fill(name);
  await page.getByRole('button', { name: 'Save template', exact: true }).click();
  await expect(page.getByText('Template saved.', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Create Todo', exact: true }).click();
  const startDate = await page.getByLabel('Start Date').inputValue();
  await page.getByRole('button', { name: 'Use a template' }).click();
  await page.getByLabel('Todo template').selectOption({ label: name });
  await page.getByRole('button', { name: 'Apply template' }).click();
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue(title);
  await expect(page.getByLabel('Activity Type')).toHaveValue('definite');
  await expect(page.getByLabel('Priority')).toHaveValue('HIGH');
  await expect(page.getByRole('button', { name: 'Remove release' })).toBeVisible();
  await expect(page.getByLabel('Start Date')).toHaveValue(startDate);
  await expect(page.getByLabel('Reminder At (optional)')).toHaveValue('');
  await expect(page.getByLabel('Completed', { exact: true })).not.toBeChecked();
  await page.getByLabel('Title', { exact: true }).fill(draftTitle);
  const creation = page.waitForResponse(result =>
    new URL(result.url()).pathname === '/api/todos' && result.request().method() === 'POST');
  await page.getByRole('button', { name: 'Create Todo', exact: true }).click();
  const created = await creation;
  expect(created.status()).toBe(200);
  const draft = await created.json();
  expect(draft).toMatchObject({ title: draftTitle, priority: 'HIGH', completed: false, endDate: null, reminderAt: null });
  const draftBefore = await request.get(`${api}/todos/${draft.id}`, { headers });
  expect(draftBefore.status()).toBe(200);
  const storedDraft = await draftBefore.json();

  await page.getByRole('link', { name: 'Create Todo', exact: true }).click();
  await page.getByRole('link', { name: 'Manage templates' }).click();
  await page.getByRole('link', { name: `Edit ${name}`, exact: true }).click();
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue(title);
  await page.getByLabel('Title', { exact: true }).fill('Edited reusable title');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Template updated.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: `Delete ${name}`, exact: true }).click();
  await page.getByRole('button', { name: 'Confirm delete' }).click();
  await expect(page.getByRole('link', { name: `Edit ${name}`, exact: true })).toHaveCount(0);

  await page.getByRole('link', { name: 'Create Todo', exact: true }).click();
  await page.getByRole('button', { name: 'Use a template' }).click();
  await expect(page.getByLabel('Todo template')).toBeVisible();
  await expect(page.getByRole('option', { name, exact: true })).toHaveCount(0);
  const retainedSource = await request.get(`${api}/todos/${source.id}`, { headers });
  expect(retainedSource.status()).toBe(200);
  expect(await retainedSource.json()).toEqual(storedSource);
  const retained = await request.get(`${api}/todos/${draft.id}`, { headers });
  expect(retained.status()).toBe(200);
  expect(await retained.json()).toEqual(storedDraft);
});
