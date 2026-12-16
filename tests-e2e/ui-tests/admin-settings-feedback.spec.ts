import { test, expect } from '@playwright/test';
import { administrator } from '../fixtures/accounts';
import { apiConfig, uiConfig } from '../backend-config';

test.beforeEach(async ({ page, request }) => {
  const login = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, { data: administrator });
  expect(login.ok()).toBeTruthy();
  await page.addInitScript(token => localStorage.setItem('jwtToken', token), await login.text());
});

test('admin pages retain failed approvals and readable user text in both themes', async ({ page }, info) => {
  const users = [{ id: 1, username: 'workspace-owner', status: 'ACTIVE' }, ...Array.from({ length: 6 }, (_, i) => ({ id: i + 2, username: `release-access-applicant-${i + 1}`, status: 'PENDING' }))];
  await page.route('**/api/admin/all-users', route => route.fulfill({ json: users }));
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  let fail = true;
  let requests = 0;
  await page.route('**/api/admin/approve-user/7', async route => {
    requests++;
    await gate;
    return route.fulfill(fail ? { status: 503, json: {} } : { status: 200, json: {} });
  });
  await page.goto(`${uiConfig.baseUrl}/admin`);
  for (const view of ['ACTIVE', 'PENDING']) {
    await page.getByRole('combobox', { name: 'View:', exact: true }).selectOption(view);
    const first = page.getByRole('table', { name: 'Workspace users' }).locator('tbody td').first();
    await expect(first).toBeVisible();
    for (const theme of ['light', 'dark']) {
      const header = page.getByRole('banner');
      if (await page.locator('html').getAttribute('data-theme') !== theme) await header.getByRole('button', { name: /Switch to .* mode/ }).click();
      const contrast = await first.evaluate(element => {
        const color = getComputedStyle(element).color;
        let node: Element | null = element, background = '';
        while (node) { const value = getComputedStyle(node).backgroundColor; if (value !== 'transparent' && value !== 'rgba(0, 0, 0, 0)') { background = value; break; } node = node.parentElement; }
        const luminance = (value: string) => value.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(v => v / 255).reduce((sum, v, i) => sum + [.2126, .7152, .0722][i] * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), 0);
        const values = [luminance(color), luminance(background)].sort((a, b) => a - b);
        return (values[1] + .05) / (values[0] + .05);
      });
      expect(contrast).toBeGreaterThanOrEqual(4.5);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
      await page.screenshot({ path: info.outputPath(`admin-${view}-${theme}.png`), fullPage: true });
    }
  }
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  const row = page.getByRole('row').filter({ has: page.getByRole('cell', { name: 'release-access-applicant-6', exact: true }) });
  await row.getByRole('button', { name: 'Approve', exact: true }).click();
  await expect(row.getByRole('button', { name: 'Approve', exact: true })).toBeDisabled();
  expect(requests).toBe(1);
  release();
  await expect(page.getByRole('alert')).toContainText('Failed to approve user');
  await expect(row).toBeVisible();
  await page.getByRole('button', { name: 'Refresh users', exact: true }).click();
  await expect(page.getByText('Loading...', { exact: true })).toBeHidden();
  fail = false;
  await row.getByRole('button', { name: 'Approve', exact: true }).click();
  await expect(page.getByText('User approved', { exact: true })).toBeVisible();
  expect(requests).toBe(2);
  await page.getByRole('combobox', { name: 'View:', exact: true }).selectOption('ACTIVE');
  await expect(page.getByRole('cell', { name: 'release-access-applicant-6', exact: true })).toBeVisible();
});

for (const capability of ['unsupported', 'denied']) {
  test(`settings explains ${capability} notifications without claiming delivery`, async ({ page }) => {
    await page.addInitScript(mode => {
      if (mode === 'unsupported') { delete (window as any).PushManager; return; }
      Object.defineProperty(Notification, 'permission', { get: () => 'denied' });
      const registration = { pushManager: { getSubscription: async () => null } };
      Object.defineProperty(navigator, 'serviceWorker', { value: { register: async () => registration, ready: Promise.resolve(registration) } });
    }, capability);
    await page.goto(`${uiConfig.baseUrl}/settings`);
    if (capability === 'unsupported') await expect(page.getByText('Not Supported:', { exact: true })).toBeVisible();
    else {
      await expect(page.getByText('Permission Denied:', { exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Enable Notifications', exact: true })).toBeDisabled();
    }
    const reconnectGuidance = page.getByText(/after a backend restart or an expired subscription/i);
    await expect(reconnectGuidance).toBeVisible();
    await expect(reconnectGuidance).toContainText('sign in if prompted and reconnect notifications in this browser');
    await expect(page.getByText('Push notifications enabled successfully!', { exact: true })).toHaveCount(0);
  });
}
