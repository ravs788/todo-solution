import { test, expect, Page } from '@playwright/test';
import { randomUUID } from 'crypto';
import { taskOwner } from '../fixtures/accounts';
import { apiConfig, uiConfig } from '../backend-config';

const ownedIds = new Set<number>();
let headers: { Authorization: string };
test.beforeEach(async ({ page, request }) => {
  ownedIds.clear();
  const login = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, { data: taskOwner });
  expect(login.ok()).toBeTruthy();
  const token = await login.text();
  headers = { Authorization: `Bearer ${token}` };
  await page.addInitScript(value => localStorage.setItem('jwtToken', value), token);
});
test.afterEach(async ({ request }) => {
  for (const id of ownedIds) {
    const removed = await request.delete(`${apiConfig.apiBaseUrl}/todos/${id}`, { headers });
    expect([204, 404]).toContain(removed.status());
  }
  ownedIds.clear();
});

async function create(page: Page, title: string, activityType = 'definite', completed = false) {
  await page.goto(`${uiConfig.baseUrl}/create`);
  await page.getByLabel('Title', { exact: true }).fill(title);
  await page.getByLabel('Activity Type', { exact: true }).selectOption(activityType);
  if (activityType === 'definite') await page.getByLabel('Completed', { exact: true }).setChecked(completed);
  const [response] = await Promise.all([
    page.waitForResponse(r => new URL(r.url()).pathname === '/api/todos' && r.request().method() === 'POST'),
    page.getByRole('button', { name: 'Create Todo', exact: true }).click()
  ]);
  expect(response.ok()).toBeTruthy();
  const saved = await response.json();
  ownedIds.add(saved.id);
  expect(saved.title).toBe(title);
  await expect(page).toHaveURL(`${uiConfig.baseUrl}/`);
  return saved;
}
async function rowFor(page: Page, title: string) {
  await page.getByLabel('Filter by Title', { exact: true }).fill(title);
  const row = page.locator('tbody tr[aria-label]').filter({ hasText: title.slice(0, 40) });
  await expect(row).toHaveCount(1);
  return row;
}
async function edit(page: Page, original: string, title: string, completed?: boolean) {
  const row = await rowFor(page, original);
  await row.getByRole('link', { name: 'Update', exact: true }).click();
  await page.getByLabel('Title', { exact: true }).fill(title);
  if (completed !== undefined) await page.getByLabel('Completed', { exact: true }).setChecked(completed);
  const [response] = await Promise.all([
    page.waitForResponse(r => /\/api\/todos\/\d+$/.test(new URL(r.url()).pathname) && r.request().method() === 'PUT'),
    page.getByRole('button', { name: 'Update Todo', exact: true }).click()
  ]);
  expect(response.ok()).toBeTruthy();
  expect((await response.json()).title).toBe(title);
  await expect(page).toHaveURL(`${uiConfig.baseUrl}/`);
  return rowFor(page, title);
}
async function remove(page: Page, title: string) {
  const row = await rowFor(page, title);
  const [response] = await Promise.all([
    page.waitForResponse(r => /\/api\/todos\/\d+$/.test(new URL(r.url()).pathname) && r.request().method() === 'DELETE'),
    row.getByRole('button', { name: 'Delete', exact: true }).click()
  ]);
  expect(response.status()).toBe(204);
  await expect(row).toHaveCount(0);
  // Dismiss the completed action notice before the next row action.
  for (const close of await page.getByRole('button', { name: 'Close notification', exact: true }).all()) await close.click();
}

test('should add, edit, and delete todos @regression', async ({ page, request }) => {
  const suffix = randomUUID();
  for (const purpose of ['Review release notes', 'Confirm launch schedule']) {
    const title = `${purpose} ${suffix}`;
    const saved = await create(page, title);
    const revised = `${title} updated`;
    await edit(page, title, revised);
    const persisted = await request.get(`${apiConfig.apiBaseUrl}/todos/${saved.id}`, { headers });
    expect(persisted.ok()).toBeTruthy();
    expect((await persisted.json()).title).toBe(revised);
    await remove(page, revised);
  }
});

test('should create todos with different activity types @regression', async ({ page, request }) => {
  for (const type of ['definite', 'regular']) {
    const saved = await create(page, `${type === 'regular' ? 'Weekly planning routine' : 'Prepare launch agenda'} ${randomUUID()}`, type);
    await expect(await rowFor(page, saved.title)).toBeVisible();
    const persisted = await request.get(`${apiConfig.apiBaseUrl}/todos/${saved.id}`, { headers });
    expect(persisted.ok()).toBeTruthy();
    expect((await persisted.json()).activityType).toBe(type);
  }
});

test('should create and manage completed todos @regression', async ({ page }) => {
  const complete = await create(page, `Completed release review ${randomUUID()}`, 'definite', true);
  const completedRow = await rowFor(page, complete.title);
  await expect(completedRow.getByRole('button', { name: 'Delete', exact: true })).toBeDisabled();
  await expect(completedRow.getByRole('link', { name: 'Update', exact: true })).toHaveCount(0);
  const active = await create(page, `Draft release agenda ${randomUUID()}`);
  const revised = await edit(page, active.title, active.title, true);
  await expect(revised.locator('td').nth(1)).toContainText('Yes');
  await expect(revised.getByRole('button', { name: 'Delete', exact: true })).toBeDisabled();
});

test('should filter and search todos @regression', async ({ page }) => {
  const group = `Release planning ${randomUUID()}`;
  const first = await create(page, `${group} outreach`);
  await create(page, `${group} checklist`);
  await create(page, `Office maintenance ${randomUUID()}`);
  await page.getByLabel('Filter by Title', { exact: true }).fill(group);
  await expect(page.locator('tbody tr[aria-label]')).toHaveCount(2);
  await page.getByLabel('Filter by Completion Status', { exact: true }).selectOption('true');
  await expect(page.getByText(/No todos match your filters/)).toBeVisible();
  await page.getByLabel('Filter by Completion Status', { exact: true }).selectOption('');
  await expect(await rowFor(page, first.title)).toBeVisible();
});

test('should handle todo validation and edge cases @regression', async ({ page }) => {
  await page.goto(`${uiConfig.baseUrl}/create`);
  await page.getByRole('button', { name: 'Create Todo', exact: true }).click();
  expect(await page.getByLabel('Title', { exact: true }).evaluate((input: HTMLInputElement) => input.validity.valueMissing)).toBe(true);
  for (const title of [`Review ${randomUUID()} ${'release scope '.repeat(12)}`, `Release <draft> & symbols @# ${randomUUID()}`, `Plan 123 milestones ${randomUUID()}`]) {
    await create(page, title);
    const row = await rowFor(page, title);
    await row.getByRole('link', { name: 'Details', exact: true }).click();
    await expect(page.getByText(title, { exact: true })).toBeVisible();
  }
});

test('should handle bulk todo operations @regression', async ({ page }) => {
  const group = `Release batch ${randomUUID()}`;
  const titles = [1, 2, 3].map(index => `${group} item ${index}`);
  for (const title of titles) await create(page, title);
  await page.getByLabel('Filter by Title', { exact: true }).fill(group);
  await expect(page.locator('tbody tr[aria-label]')).toHaveCount(3);
  const revised = `${titles[0]} updated`;
  await edit(page, titles[0], revised);
  for (const title of [revised, ...titles.slice(1)]) await remove(page, title);
  await page.getByLabel('Filter by Title', { exact: true }).fill(group);
  await expect(page.locator('tbody tr[aria-label]')).toHaveCount(0);
});
