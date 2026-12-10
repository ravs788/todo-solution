import { administrator } from '../fixtures/accounts';
import { randomUUID } from 'crypto';
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { apiConfig, uiConfig } from '../backend-config';

let cleanupIds: number[] = [];
let cleanupHeaders: { Authorization: string };
test.afterEach(async ({ request }) => {
  for (const id of cleanupIds) {
    const removed = await request.delete(`${apiConfig.apiBaseUrl}/todos/${id}`, { headers: cleanupHeaders });
    expect(removed.status()).toBe(204);
  }
  cleanupIds = [];
});

test('dragging on page two persists order without changing pages', { tag: '@regression' }, async ({ page, request, isMobile }) => {
  test.skip(isMobile, 'Native desktop drag gesture; touch interactions are a separate scenario.');
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 1100 });
  const username = `ordering-owner-${randomUUID()}`;
  const password = 'Ordering-owner-password';
  const registration = await request.post(`${apiConfig.apiBaseUrl}/auth/register`, { data: { username, password } });
  expect(registration.status()).toBe(201);
  const adminLogin = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, {
    data: administrator
  });
  expect(adminLogin.ok()).toBeTruthy();
  const adminHeaders = { Authorization: `Bearer ${await adminLogin.text()}` };
  const pending = await request.get(`${apiConfig.apiBaseUrl}/admin/pending-users`, { headers: adminHeaders });
  expect(pending.ok()).toBeTruthy();
  const applicant = (await pending.json()).find((user: any) => user.username === username);
  expect(applicant).toBeTruthy();
  const approval = await request.post(`${apiConfig.apiBaseUrl}/admin/approve-user/${applicant.id}`, { headers: adminHeaders });
  expect(approval.ok()).toBeTruthy();
  const loginResponse = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, { data: { username, password } });
  expect(loginResponse.ok()).toBeTruthy();
  const headers = { Authorization: `Bearer ${await loginResponse.text()}` };
  const created: { id: number; title: string }[] = [];
  cleanupIds = [];
  cleanupHeaders = headers;
    for (let index = 1; index <= 12; index++) {
      const response = await request.post(`${apiConfig.apiBaseUrl}/todos`, {
        headers, data: { title: `Prioritize release check ${index}`, activityType: 'definite' }
      });
      expect(response.ok()).toBeTruthy();
      created.push(await response.json());
      cleanupIds.push(created[created.length - 1].id);
    }
    const login = new LoginPage(page, uiConfig.baseUrl);
    await login.goto();
    expect(await login.login(username, password)).toBe(true);
    const rows = page.locator('table.custom-table tbody tr[draggable="true"]');
    await expect(rows).toHaveCount(10);
    await page.getByLabel('Rows per page:').selectOption('5');
    await page.getByRole('button', { name: 'Go to next page, page 2', exact: true }).click();
    await expect(page.getByText('Page 2 of 3', { exact: true })).toBeVisible();
    const titles = () => rows.locator('td:first-child');
    await expect(titles()).toContainText(created.slice(5, 10).map(todo => todo.title));
    // Adjacent page-two rows fit the stacked tablet layout as well as desktop.
    // The full twelve-ID payload and persisted order are still checked below.
    const expected = [...created];
    const [moved] = expected.splice(6, 1);
    expected.splice(5, 0, moved);
    const source = page.getByRole('row', { name: `Todo: ${created[6].title}, not completed, reminder none`, exact: true }).locator('td').first();
    const target = page.getByRole('row', { name: `Todo: ${created[5].title}, not completed, reminder none`, exact: true }).locator('td').first();
    await source.scrollIntoViewIfNeeded();
    const from = await source.boundingBox();
    const to = await target.boundingBox();
    expect(from).not.toBeNull();
    expect(to).not.toBeNull();
    for (const bounds of [from!, to!]) {
      expect(bounds.y).toBeGreaterThanOrEqual(0);
      expect(bounds.y + bounds.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    }
    const [saved] = await Promise.all([
      page.waitForResponse(response => new URL(response.url()).pathname === '/api/todos/reorder' && response.request().method() === 'PUT', { timeout: 10000 }),
      (async () => {
        await page.mouse.move(from!.x + 20, from!.y + from!.height / 2);
        await page.mouse.down();
        await page.mouse.move(from!.x + 20, from!.y + from!.height / 2 - 12, { steps: 4 });
        await page.mouse.move(to!.x + 20, to!.y + to!.height / 2, { steps: 12 });
        await page.mouse.up();
      })()
    ]);
    expect(saved.ok()).toBeTruthy();
    expect(saved.request().postDataJSON()).toEqual(expected.map(todo => todo.id));
    await expect(page.getByText('Page 2 of 3', { exact: true })).toBeVisible();
    await expect(titles()).toContainText(expected.slice(5, 10).map(todo => todo.title));
    await page.reload();
    await page.getByLabel('Rows per page:').selectOption('5');
    await page.getByRole('button', { name: 'Go to next page, page 2', exact: true }).click();
    await expect(titles()).toContainText(expected.slice(5, 10).map(todo => todo.title));
    const persisted = await request.get(`${apiConfig.apiBaseUrl}/todos`, { headers });
    expect(persisted.ok()).toBeTruthy();
    expect((await persisted.json()).map((todo: any) => todo.id)).toEqual(expected.map(todo => todo.id));
});
