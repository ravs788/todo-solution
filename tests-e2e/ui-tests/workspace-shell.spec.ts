import { test, expect } from '@playwright/test';
import { administrator, taskOwner } from '../fixtures/accounts';
import { uiConfig } from '../backend-config';

for (const [role, account] of [['owner', taskOwner], ['admin', administrator]] as const) {
  test(`${role} can navigate the responsive workspace, skip content and sign out`, async ({ page }, info) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(uiConfig.baseUrl + '/settings');
    const signIn = async (credentials: typeof account) => {
      await page.getByLabel('Username', { exact: true }).fill(credentials.username);
      await page.getByLabel('Password', { exact: true }).fill(credentials.password);
      await page.getByRole('button', { name: 'Login', exact: true }).click();
      await expect(page).toHaveURL(uiConfig.baseUrl + '/');
      await expect(page.locator('h2.todo-list-title')).toBeVisible();
    };
    await signIn(account);
    const header = page.getByRole('banner');
    const nav = page.getByRole('navigation', { name: 'Primary', exact: true });
    const main = page.getByRole('main', { name: 'Workspace' });
    await expect(page.getByRole('button', { name: 'Logout', exact: true })).toHaveCount(1);
    if (role === 'owner') await expect(nav.getByRole('link', { name: 'Admin Panel' })).toHaveCount(0);
    const destinations = [['Home', '/'], ['Create Todo', '/create'], ['Settings', '/settings']];
    if (role === 'admin') destinations.push(['Admin Panel', '/admin']);
    for (const [label, path] of destinations) {
      const link = nav.getByRole('link', { name: label, exact: true });
      await link.click();
      await expect(page).toHaveURL(uiConfig.baseUrl + path);
      await expect(link).toHaveAttribute('aria-current', 'page');
      await expect(page.getByRole('main')).toHaveCount(1);
      await expect(page.getByRole('button', { name: 'Logout', exact: true })).toHaveCount(1);
    }
    for (const theme of ['light', 'dark']) {
      await expect(page.locator('html')).toHaveAttribute('data-theme', /^(light|dark)$/);
      if (await page.locator('html').getAttribute('data-theme') !== theme) {
        await header.getByRole('button', { name: /Switch to .* mode/ }).click();
      }
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      const viewport = page.viewportSize()!.width;
      expect(await header.evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(viewport);
      for (const control of [...await header.getByRole('button').all(), ...await nav.getByRole('link').all()]) {
        const bounds = await control.boundingBox();
        expect(bounds).not.toBeNull();
        expect(bounds!.x).toBeGreaterThanOrEqual(0);
        expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport + .5);
      }
      await page.screenshot({ path: info.outputPath(`shell-${role}-${theme}.png`), fullPage: true });
    }
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await skip.focus();
    const bounds = await skip.boundingBox();
    expect(bounds!.y).toBeGreaterThanOrEqual(0);
    await page.keyboard.press('Enter');
    await expect(main).toBeFocused();
    await page.evaluate(() => sessionStorage.setItem('undoRedoHistory', 'logout-cleanup-probe'));
    await header.getByRole('button', { name: 'Logout', exact: true }).click();
    await expect(page).toHaveURL(uiConfig.baseUrl + '/login');
    await expect(page.getByRole('main', { name: 'Welcome Back!' })).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem('jwtToken'))).toBeNull();
    expect(await page.evaluate(() => sessionStorage.getItem('undoRedoHistory'))).toBeNull();
    // The same tab must recover a valid route and the owner's navigation after an admin session.
    await signIn(taskOwner);
    await expect(page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Admin Panel' })).toHaveCount(0);
  });
}
