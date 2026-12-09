import { test, expect } from '@playwright/test';
import { taskOwner } from '../fixtures/accounts';
import { apiConfig, uiConfig } from '../backend-config';

const tasks = Array.from({ length: 12 }, (_, i) => ({ id: i + 1, title: `Plan release ${i + 1} ${'accessible-workspace-'.repeat(6)}`, completed: false, tags: ['release-planning'], priority: 'MEDIUM' }));
test.beforeEach(async ({ page, request }) => {
  const login = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, { data: taskOwner });
  expect(login.ok()).toBeTruthy();
  const token = await login.text();
  await page.addInitScript(value => localStorage.setItem('jwtToken', value), token);
});

test('loading and failed reads never look empty; retry recovers', async ({ page }) => {
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let fail = true;
  await page.route('**/api/todos', async route => {
    if (route.request().resourceType() === 'fetch') return route.fulfill({ json: [] });
    await gate;
    await route.fulfill(fail ? { status: 503, json: {} } : { json: [] });
  });
  await page.goto(uiConfig.baseUrl);
  await expect(page.getByText('Loading todos…', { exact: true })).toBeVisible();
  await expect(page.getByText(/No todos found/)).toHaveCount(0);
  release();
  await expect(page.getByRole('alert')).toContainText('Unable to load todos');
  await expect(page.getByText(/No todos found/)).toHaveCount(0);
  fail = false;
  await page.getByRole('button', { name: 'Retry loading todos' }).click();
  await expect(page.getByText(/No todos found/)).toBeVisible();
});

test('long task content, filters, pagination and keyboard reorder remain usable', async ({ page }, info) => {
  await page.route('**/api/todos', route => route.fulfill({ json: tasks }));
  let order: number[] = [];
  await page.route('**/api/todos/reorder', route => {
    order = route.request().postDataJSON();
    return route.fulfill({ status: 503, json: {} });
  });
  await page.goto(uiConfig.baseUrl);
  await expect(page.getByRole('row', { name: `Todo: ${tasks[0].title}, not completed, reminder none`, exact: true })).toBeVisible();
  const move = page.getByRole('button', { name: `Move down: ${tasks[0].title}`, exact: true });
  await move.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('alert')).toContainText('previous order has been restored');
  expect(order.slice(0, 2)).toEqual([2, 1]);
  await expect(page.locator('tbody tr').first()).toContainText('Plan release 1 ');
  await page.getByLabel('Rows per page:').selectOption('5');
  await page.getByRole('button', { name: 'Go to next page, page 2', exact: true }).click();
  await expect(page.getByText('Page 2 of 3', { exact: true })).toBeVisible();
  await page.getByLabel('Filter by Title', { exact: true }).fill('no matching release');
  await expect(page.getByText(/No todos match your filters/)).toBeVisible();
  await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
  await expect(page.getByText('Page 1 of 3', { exact: true })).toBeVisible();
  for (const theme of ['light', 'dark']) {
    if (await page.locator('html').getAttribute('data-theme') !== theme) await page.getByRole('button', { name: /Switch to .* mode/ }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
    await page.screenshot({ path: info.outputPath(`task-list-${theme}.png`), fullPage: true });
  }
});

test('older refresh results cannot replace the latest task list', async ({ page }) => {
  let releaseFirst!: () => void;
  const first = new Promise<void>(resolve => { releaseFirst = resolve; });
  let calls = 0;
  await page.route('**/api/todos', async route => {
    if (route.request().resourceType() === 'fetch') return route.fulfill({ json: [] });
    if (++calls === 1) { await first; return route.fulfill({ json: [{ ...tasks[0], title: 'Older result' }] }); }
    return route.fulfill({ json: [{ ...tasks[0], title: 'Latest result' }] });
  });
  await page.goto(uiConfig.baseUrl);
  await expect(page.getByText('Loading todos…')).toBeVisible();
  // Same event the app emits after an undo; exercise two overlapping reads deterministically.
  await page.evaluate(() => window.dispatchEvent(new Event('refresh-todos')));
  await expect(page.getByRole('row', { name: 'Todo: Latest result, not completed, reminder none', exact: true }).getByRole('cell').first()).toBeVisible();
  const completed = page.waitForResponse(response => response.request().resourceType() === 'xhr' && response.url().endsWith('/api/todos'));
  releaseFirst();
  await (await completed).finished();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await expect(page.getByRole('row', { name: 'Todo: Latest result, not completed, reminder none', exact: true }).getByRole('cell').first()).toBeVisible();
  await expect(page.getByRole('row', { name: 'Todo: Older result, not completed, reminder none', exact: true })).toHaveCount(0);
});
