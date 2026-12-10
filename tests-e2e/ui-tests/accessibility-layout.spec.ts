import { test, expect, Page } from '@playwright/test';
import { administrator, taskOwner } from '../fixtures/accounts';
import { apiConfig, uiConfig } from '../backend-config';

test.use({ timezoneId: 'Asia/Kolkata' });

async function inspectScreen(page: Page) {
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  const unlabeled = await page.locator('input,select,textarea').evaluateAll(elements => elements.filter(element => {
    const field = element as HTMLInputElement;
    return field.type !== 'hidden' && field.getClientRects().length && !field.labels?.length && !field.getAttribute('aria-label') && !field.getAttribute('aria-labelledby');
  }).map(field => field.outerHTML));
  expect(unlabeled).toEqual([]);
  for (const button of await page.getByRole('button').all()) {
    if (!await button.isVisible()) continue;
    const box = await button.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(24);
    expect(box!.height).toBeGreaterThanOrEqual(24);
    expect(box!.x).toBeGreaterThanOrEqual(-.5);
    expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width + .5);
  }
  // Sample the actual normal text/foreground on each migrated screen; U03/U08
  // separately verify control boundaries and status/table token pairs.
  const text = page.locator('main h1,main h2').first();
  const ratio = await text.evaluate(element => {
    const color = getComputedStyle(element).color;
    let background = '', node: Element | null = element;
    while (node) { const candidate = getComputedStyle(node).backgroundColor; if (candidate !== 'transparent' && candidate !== 'rgba(0, 0, 0, 0)') { background = candidate; break; } node = node.parentElement; }
    const lum = (value: string) => value.match(/[\d.]+/g)!.slice(0, 3).map(Number).map(v => v / 255).reduce((sum, v, i) => sum + [.2126, .7152, .0722][i] * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4), 0);
    const values = [lum(color), lum(background)].sort((a, b) => a - b);
    return (values[1] + .05) / (values[0] + .05);
  });
  expect(ratio).toBeGreaterThanOrEqual(4.5);
  expect(await page.locator('.ui-button').first().evaluate(button => getComputedStyle(button).transitionDuration)).toBe('0s');
  // Theme changes should preserve typography and geometry on every active screen.
  const structure = await page.locator('main h1, main h2, main label, main input, main select, main textarea, main button, main a, main th, main td, header button, header a, nav a').evaluateAll(elements => elements.filter(element => element.getClientRects().length).map(element => {
    const style = getComputedStyle(element);
    const properties = ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'textTransform', 'display', 'padding', 'margin', 'borderWidth', 'borderRadius', 'width', 'height'] as const;
    return { tag: element.tagName, styles: Object.fromEntries(properties.map(property => [property, style[property]])) };
  }));
  const palette = await page.locator('.ui-auth-page, .ui-shell').first().evaluate(element => {
    const style = getComputedStyle(element);
    return { color: style.color, background: style.backgroundColor };
  });
  return { structure, palette };
}

test('public auth screens reflow with labels, headings and readable themes', async ({ page }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['/login', '/register', '/forgot-password', '/reset-password']) {
    await page.goto(uiConfig.baseUrl + path);
    const themeStructure = [];
    for (const theme of ['light', 'dark']) {
      if (await page.locator('html').getAttribute('data-theme') !== theme) await page.getByRole('button', { name: /Switch to .* mode/ }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      themeStructure.push(await inspectScreen(page));
      await expect(page).not.toHaveTitle('React App');
      await page.screenshot({ path: info.outputPath(`public-${path.slice(1)}-${theme}.png`), fullPage: true });
    }
    expect(themeStructure[1].structure, `Theme typography/layout on ${path}`).toEqual(themeStructure[0].structure);
    expect(themeStructure[1].palette, `Theme colors on ${path}`).not.toEqual(themeStructure[0].palette);
  }
});

test('workspace screens reflow and focus the new main content after navigation', async ({ page, request }, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const login = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, { data: administrator });
  expect(login.ok()).toBeTruthy();
  await page.addInitScript(token => localStorage.setItem('jwtToken', token), await login.text());
  const task = { id: 811, title: 'Review a release plan with a deliberately descriptive title and long details', completed: false, activityType: 'definite', startDate: '2026-12-01T10:00:00', tags: [{ name: 'accessibility-planning' }], priority: 'HIGH' };
  await page.route(/\/api\/todos(?:\/.*)?$/, route => route.fulfill({ json: route.request().url().endsWith('/811') ? task : [task] }));
  await page.route('**/api/admin/all-users', route => route.fulfill({ json: [{ id: 9, username: 'release-access-owner-with-a-descriptive-name', status: 'ACTIVE' }] }));
  for (const path of ['/', '/create', '/update/811', '/todo/811', '/delete/811', '/settings', '/admin', '/unavailable']) {
    await page.goto(uiConfig.baseUrl + path);
    const main = page.getByRole('main', { name: 'Workspace', exact: true });
    if (path === '/create') expect(await page.getByLabel('Start Date', { exact: true }).evaluate((input: HTMLInputElement) => Math.abs(new Date(input.value).getTime() - Date.now()))).toBeLessThan(90000);
    if (path === '/update/811') await expect(page.getByLabel('Title', { exact: true })).toHaveValue(task.title);
    if (path === '/todo/811') await expect(page.getByText(task.title, { exact: true })).toBeVisible();
    await expect(main).toBeFocused();
    const themeStructure = [];
    for (const theme of ['light', 'dark']) {
      const header = page.getByRole('banner');
      if (await page.locator('html').getAttribute('data-theme') !== theme) await header.getByRole('button', { name: /Switch to .* mode/ }).click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
      themeStructure.push(await inspectScreen(page));
      await page.screenshot({ path: info.outputPath(`workspace-${path.replaceAll('/', '-') || 'home'}-${theme}.png`), fullPage: true });
    }
    expect(themeStructure[1].structure, `Theme typography/layout on ${path}`).toEqual(themeStructure[0].structure);
    expect(themeStructure[1].palette, `Theme colors on ${path}`).not.toEqual(themeStructure[0].palette);
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await skip.focus(); await page.keyboard.press('Enter'); await expect(main).toBeFocused();
    await page.getByRole('navigation', { name: 'Primary', exact: true }).getByRole('link', { name: path === '/settings' ? 'Home' : 'Settings', exact: true }).click();
    await expect(main).toBeFocused();
  }
});

test('owner cannot reach the admin screen through a direct route', async ({ page, request }) => {
  const login = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, { data: taskOwner });
  expect(login.ok()).toBeTruthy();
  await page.addInitScript(token => localStorage.setItem('jwtToken', token), await login.text());
  await page.goto(`${uiConfig.baseUrl}/admin`);
  await expect(page.getByRole('heading', { name: 'Page unavailable', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Admin Panel – All Users', exact: true })).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Primary', exact: true }).getByRole('link', { name: 'Admin Panel', exact: true })).toHaveCount(0);
});

test('320 CSS pixel reflow keeps public and workspace controls available', async ({ page, request }, info) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${uiConfig.baseUrl}/register`);
  await inspectScreen(page);
  const login = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, { data: administrator });
  expect(login.ok()).toBeTruthy();
  await page.evaluate(token => localStorage.setItem('jwtToken', token), await login.text());
  await page.route('**/api/todos', route => route.fulfill({ json: [{ id: 811, title: 'Review release accessibility and a long task title', completed: false, tags: ['planning'] }] }));
  await page.route('**/api/admin/all-users', route => route.fulfill({ json: [{ id: 9, username: 'workspace-release-owner', status: 'ACTIVE' }] }));
  for (const path of ['/', '/create', '/settings', '/admin']) {
    await page.goto(uiConfig.baseUrl + path);
    await expect(page.getByRole('main', { name: 'Workspace', exact: true })).toBeVisible();
    if (path === '/') await expect(page.getByRole('table')).toBeVisible();
    await inspectScreen(page);
    await page.screenshot({ path: info.outputPath(`compact-${path.replaceAll('/', '-') || 'home'}.png`), fullPage: true });
  }
});
