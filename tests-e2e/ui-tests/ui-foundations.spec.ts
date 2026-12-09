import { test, expect } from '@playwright/test';
import { uiConfig } from '../backend-config';
import { taskOwner } from '../fixtures/accounts';

test('modern login preserves readable themes, keyboard focus and responsive task space', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(uiConfig.baseUrl);
  const login = page.getByRole('button', { name: 'Login', exact: true });
  await expect(page.getByRole('main')).toHaveAccessibleName('Welcome Back!');
  await expect(page.locator('html')).toHaveAttribute('data-theme', /^(light|dark)$/);
  for (const theme of ['light', 'dark']) {
    if (await page.locator('html').getAttribute('data-theme') !== theme) {
      await page.getByRole('button', { name: /Switch to .* mode/ }).click();
    }
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
    const metrics = await page.evaluate(() => {
      const luminance = (color: string) => {
        const rgb = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(v => v / 255);
        return rgb.reduce((sum, v, index) => sum + [0.2126, 0.7152, 0.0722][index] *
          (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), 0);
      };
      const ratio = (a: string, b: string) => {
        const values = [luminance(a), luminance(b)].sort((x, y) => x - y);
        return (values[1] + .05) / (values[0] + .05);
      };
      const input = getComputedStyle(document.querySelector('#login-username')!);
      const action = getComputedStyle(document.querySelector('button[type="submit"]')!);
      return {
        overflow: document.documentElement.scrollWidth - innerWidth,
        inputFont: parseFloat(input.fontSize),
        actionContrast: ratio(action.color, action.backgroundColor),
        inputBoundaryContrast: ratio(input.borderTopColor, input.backgroundColor)
      };
    });
    expect(metrics.overflow).toBeLessThanOrEqual(0);
    expect(metrics.inputFont).toBeGreaterThanOrEqual(16);
    expect(metrics.actionContrast).toBeGreaterThanOrEqual(4.5);
    expect(metrics.inputBoundaryContrast).toBeGreaterThanOrEqual(3);
    await page.getByLabel('Password', { exact: true }).focus();
    await page.keyboard.press('Tab');
    await expect(login).toBeFocused();
    const outline = await login.evaluate(button => getComputedStyle(button).outlineWidth);
    expect(parseFloat(outline)).toBeGreaterThanOrEqual(3);
    await page.screenshot({ path: info.outputPath(`login-${theme}.png`), fullPage: true });
  }
  await page.getByLabel('Username', { exact: true }).fill(taskOwner.username);
  await page.getByLabel('Password', { exact: true }).fill(taskOwner.password);
  await login.click();
  await expect(page.locator('h2.todo-list-title')).toBeVisible();
  // Shell/task-specific overflow remains tracked in R33/R34; check shared breakpoint behavior here.
  const width = await page.locator('.container').first().evaluate(element => element.getBoundingClientRect().width);
  expect(width).toBeLessThanOrEqual(page.viewportSize()!.width);
  if (page.viewportSize()!.width >= 768) expect(width).toBeGreaterThan(540);
});
