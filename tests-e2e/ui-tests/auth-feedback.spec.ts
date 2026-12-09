import { test, expect } from '@playwright/test';
import { uiConfig } from '../backend-config';

for (const screen of ['login', 'register']) {
  test(`${screen} keeps failed input and blocks a repeated pending submission`, async ({ page }) => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => { release = resolve; });
    let requests = 0;
    await page.route(`**/api/auth/${screen}`, async route => {
      requests++;
      await gate;
      await route.fulfill({ status: 503, contentType: 'text/plain', body: 'Temporarily unavailable' });
    });
    await page.goto(`${uiConfig.baseUrl}/${screen}`);
    await page.getByLabel('Username', { exact: true }).fill('release-planner');
    await page.getByLabel('Password', { exact: true }).fill('workspace-passphrase');
    if (screen === 'register') await page.getByLabel('Confirm Password', { exact: true }).fill('workspace-passphrase');
    const button = page.getByRole('button', { name: screen === 'login' ? 'Login' : 'Register', exact: true });
    await button.click();
    await expect(button).toBeDisabled();
    await page.keyboard.press('Enter');
    expect(requests).toBe(1);
    release();
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(button).toBeEnabled();
    await expect(page.getByLabel('Username', { exact: true })).toHaveValue('release-planner');
    await expect(page.getByLabel('Password', { exact: true })).toHaveValue('workspace-passphrase');
    expect(requests).toBe(1);
  });
}

test('registration validates missing and mismatched input; recovery stays unavailable', async ({ page }) => {
  await page.goto(`${uiConfig.baseUrl}/register`);
  await page.getByRole('button', { name: 'Register', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Username and password are required');
  await page.getByLabel('Username', { exact: true }).fill('release-planner');
  await page.getByLabel('Password', { exact: true }).fill('workspace-passphrase');
  await page.getByLabel('Confirm Password', { exact: true }).fill('different-passphrase');
  await page.getByRole('button', { name: 'Register', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Passwords do not match');
  await page.goto(`${uiConfig.baseUrl}/forgot-password`);
  await expect(page.getByRole('heading', { name: 'Password recovery is currently unavailable' })).toBeVisible();
  await expect(page.locator('input')).toHaveCount(0);
});
