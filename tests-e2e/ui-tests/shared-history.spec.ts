import { test, expect } from '@playwright/test';
import { randomUUID } from 'crypto';
import { taskOwner } from '../fixtures/accounts';
import { apiConfig, uiConfig } from '../backend-config';

test('keyboard and toolbar operate on the same persisted deletion after route changes', async ({ page, request }) => {
  const login = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, { data: taskOwner });
  expect(login.ok()).toBeTruthy();
  const token = await login.text();
  const headers = { Authorization: `Bearer ${token}` };
  const title = `Restore release checklist ${randomUUID()}`;
  await page.addInitScript(value => localStorage.setItem('jwtToken', value), token);
  try {
    const created = await request.post(`${apiConfig.apiBaseUrl}/todos`, { headers, data: { title, activityType: 'definite', priority: 'HIGH', tags: ['release'] } });
    expect(created.ok()).toBeTruthy();
    await page.goto(uiConfig.baseUrl);
    await page.getByLabel('Filter by Title', { exact: true }).fill(title);
    const row = page.locator('tbody tr[aria-label]').filter({ hasText: title.slice(0, 40) });
    await expect(row).toHaveCount(1);
    const [deleted] = await Promise.all([
      page.waitForResponse(r => /\/api\/todos\/\d+$/.test(new URL(r.url()).pathname) && r.request().method() === 'DELETE'),
      row.getByRole('button', { name: 'Delete', exact: true }).click()
    ]);
    expect(deleted.status()).toBe(204);
    await expect(row).toHaveCount(0);
    await page.getByRole('navigation', { name: 'Primary', exact: true }).getByRole('link', { name: 'Settings', exact: true }).click();
    await page.getByRole('navigation', { name: 'Primary', exact: true }).getByRole('link', { name: 'Home', exact: true }).click();
    await page.getByLabel('Filter by Title', { exact: true }).fill(title);
    await page.getByRole('main', { name: 'Workspace', exact: true }).focus();
    const [restored] = await Promise.all([
      page.waitForResponse(r => new URL(r.url()).pathname === '/api/todos' && r.request().method() === 'POST'),
      page.keyboard.press('Control+z')
    ]);
    expect(restored.ok()).toBeTruthy();
    const saved = await restored.json();
    expect(saved.priority).toBe('HIGH');
    expect(saved.tags.map((tag: any) => tag.name)).toContain('release');
    await expect(row).toHaveCount(1);
    const redo = page.getByRole('group', { name: 'Action history', exact: true }).getByRole('button', { name: 'Redo last undone action', exact: true });
    await expect(redo).toBeEnabled();
    const [redone] = await Promise.all([
      page.waitForResponse(r => /\/api\/todos\/\d+$/.test(new URL(r.url()).pathname) && r.request().method() === 'DELETE'),
      redo.click()
    ]);
    expect(redone.status()).toBe(204);
    await expect(row).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('button', { name: 'Undo last action', exact: true })).toBeDisabled();
  } finally {
    const all = await request.get(`${apiConfig.apiBaseUrl}/todos`, { headers });
    expect(all.ok()).toBeTruthy();
    for (const owned of (await all.json()).filter((todo: any) => todo.title === title)) {
      const removed = await request.delete(`${apiConfig.apiBaseUrl}/todos/${owned.id}`, { headers });
      expect(removed.status()).toBe(204);
    }
  }
});

for (const path of ['/', '/delete/811']) {
  test(`a pending delete on ${path} cannot redirect or announce success after logout`, async ({ page, request }) => {
    const login = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, { data: taskOwner });
    expect(login.ok()).toBeTruthy();
    await page.addInitScript(token => localStorage.setItem('jwtToken', token), await login.text());
    await page.route('**/api/todos', route => route.fulfill({ json: [{ id: 811, title: 'Review a pending release', completed: false, tags: [] }] }));
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    await page.route('**/api/todos/811', async route => { await gate; return route.fulfill({ status: 204 }); });
    await page.goto(uiConfig.baseUrl + path);
    const remove = path === '/' ? page.getByRole('row', { name: 'Todo: Review a pending release, not completed, reminder none', exact: true }).getByRole('button', { name: 'Delete', exact: true }) : page.getByRole('button', { name: 'Yes, Delete', exact: true });
    await remove.click();
    await expect(remove).toBeDisabled();
    await page.getByRole('button', { name: 'Logout', exact: true }).click();
    const response = page.waitForResponse(r => r.url().endsWith('/api/todos/811') && r.request().method() === 'DELETE');
    release();
    await (await response).finished();
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await expect(page).toHaveURL(`${uiConfig.baseUrl}/login`);
    await expect(page.getByRole('main', { name: 'Welcome Back!', exact: true })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Toast notifications', exact: true })).toHaveCount(0);
  });
}
