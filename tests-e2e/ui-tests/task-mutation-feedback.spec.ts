import { test, expect } from '@playwright/test';
import { taskOwner } from '../fixtures/accounts';
import { apiConfig, uiConfig } from '../backend-config';

const task = { id: 811, title: 'Prepare release notes', activityType: 'definite', startDate: '2026-12-01T10:00:00', completed: false, tags: [{ name: 'release' }], priority: 'HIGH', reminderAt: '2026-12-10T12:00:00' };
test.beforeEach(async ({ page, request }) => {
  const login = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, { data: taskOwner });
  expect(login.ok()).toBeTruthy();
  await page.addInitScript(token => localStorage.setItem('jwtToken', token), await login.text());
});
for (const operation of ['create', 'update', 'delete']) {
  test(`${operation} suppresses repeated submissions, announces failure and allows explicit retry`, async ({ page }) => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    let requests = 0;
    let fail = true;
    let saved: any;
    await page.route(/\/api\/todos(?:\/.*)?$/, async route => {
      const method = route.request().method();
      if (method === 'GET') return route.fulfill({ json: route.request().url().endsWith('/811') ? task : [] });
      requests++;
      saved = method === 'DELETE' ? undefined : route.request().postDataJSON();
      await gate;
      return route.fulfill(fail ? { status: 503, json: {} } : method === 'DELETE' ? { status: 204 } : { status: operation === 'create' ? 201 : 200, json: { ...task, ...saved } });
    });
    await page.goto(`${uiConfig.baseUrl}/${operation === 'create' ? 'create' : `${operation}/811`}`);
    if (operation !== 'delete') {
      await page.getByLabel('Title', { exact: true }).fill('Review release accessibility');
      if (operation === 'create') await page.getByLabel('Start Date', { exact: true }).fill('2026-12-01T10:00');
    } else await expect(page.getByText('Todo #811', { exact: true })).toBeVisible();
    const button = page.getByRole('button', { name: operation === 'create' ? 'Create Todo' : operation === 'update' ? 'Update Todo' : 'Yes, Delete', exact: true });
    await button.click();
    await expect.poll(() => requests).toBe(1);
    await expect(button).toBeDisabled();
    await page.keyboard.press('Enter');
    expect(requests).toBe(1);
    release();
    await expect(page.getByRole('alert')).toContainText(operation === 'delete' ? 'Unable to delete' : 'Your input has been kept');
    await expect(button).toBeEnabled();
    if (operation !== 'delete') await expect(page.getByLabel('Title', { exact: true })).toHaveValue('Review release accessibility');
    if (operation === 'update') { expect(saved.priority).toBe('HIGH'); expect(saved.tags).toEqual(['release']); expect(saved.reminderAt).toBe('2026-12-10T12:00'); }
    fail = false;
    await button.click();
    await expect(page).toHaveURL(uiConfig.baseUrl + '/');
    expect(requests).toBe(2);
  });
}

test('failed edit loads cannot submit a blank replacement; tag removal works with Space', async ({ page }) => {
  let fail = true;
  await page.route('**/api/todos/811', route => route.fulfill(fail ? { status: 404, json: {} } : { json: task }));
  await page.goto(`${uiConfig.baseUrl}/update/811`);
  await expect(page.getByRole('alert')).toContainText('Unable to load this todo');
  await expect(page.getByRole('button', { name: 'Update Todo', exact: true })).toHaveCount(0);
  fail = false;
  await page.getByRole('button', { name: 'Retry loading todo', exact: true }).click();
  await expect(page.getByLabel('Title', { exact: true })).toHaveValue(task.title);
  await expect(page.getByLabel('Start Date', { exact: true })).not.toBeEditable();
  await expect(page.getByText('Start date is fixed after creation.')).toBeVisible();
  await page.getByRole('button', { name: 'Remove release', exact: true }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: 'Remove release', exact: true })).toHaveCount(0);
});

for (const operation of ['create', 'update', 'delete']) {
  test(`a ${operation} request finishing after leaving the form does not redirect the new screen`, async ({ page }) => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    const method = operation === 'create' ? 'POST' : operation === 'update' ? 'PUT' : 'DELETE';
    await page.route(/\/api\/todos(?:\/.*)?$/, async route => {
      if (route.request().method() === 'GET') return route.fulfill({ json: route.request().url().endsWith('/811') ? task : [] });
      await gate;
      return route.fulfill(operation === 'delete' ? { status: 204 } : { status: operation === 'create' ? 201 : 200, json: task });
    });
    await page.goto(`${uiConfig.baseUrl}/${operation === 'create' ? 'create' : `${operation}/811`}`);
    if (operation !== 'delete') await page.getByLabel('Title', { exact: true }).fill('Review release notes');
    const submit = page.getByRole('button', { name: operation === 'create' ? 'Create Todo' : operation === 'update' ? 'Update Todo' : 'Yes, Delete', exact: true });
    await submit.click();
    await expect(submit).toBeDisabled();
    await page.getByRole('navigation', { name: 'Primary', exact: true }).getByRole('link', { name: 'Settings', exact: true }).click();
    const saved = page.waitForResponse(response => response.request().method() === method && /\/api\/todos(?:\/811)?$/.test(response.url()));
    release();
    await (await saved).finished();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(page).toHaveURL(`${uiConfig.baseUrl}/settings`);
  });
}
