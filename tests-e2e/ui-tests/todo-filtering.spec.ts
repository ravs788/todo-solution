import { randomUUID } from 'node:crypto';
import { expect, test, type APIRequestContext } from '@playwright/test';
import { apiConfig, uiConfig } from '../backend-config';
import { administrator } from '../fixtures/accounts';

async function authorization(request: APIRequestContext, account: { username: string; password: string }) {
  const response = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, { data: account });
  expect(response.ok()).toBeTruthy();
  return { Authorization: `Bearer ${await response.text()}` };
}

test('combines filters across pages and clears them for the signed-in owner', { tag: '@regression' }, async ({ page, request }) => {
  const api = apiConfig.apiBaseUrl;
  const account = { username: `filter-owner-${randomUUID()}`, password: 'Filter-owner-password' };
  const registration = await request.post(`${api}/auth/register`, { data: account });
  expect(registration.status()).toBe(201);

  const adminHeaders = await authorization(request, administrator);
  const pending = await request.get(`${api}/admin/pending-users`, { headers: adminHeaders });
  expect(pending.ok()).toBeTruthy();
  const applicant = (await pending.json() as { id: number; username: string }[])
    .find(user => user.username === account.username);
  expect(applicant).toBeDefined();
  const approval = await request.post(`${api}/admin/approve-user/${applicant!.id}`, { headers: adminHeaders });
  expect(approval.ok()).toBeTruthy();
  const ownerHeaders = await authorization(request, account);

  const created: { id: number; headers: typeof ownerHeaders }[] = [];
  async function create(title: string, tag: string, priority: string, completed = false, headers = ownerHeaders) {
    const response = await request.post(`${api}/todos`, { headers, data: { title, tags: [tag], priority, completed } });
    expect(response.ok()).toBeTruthy();
    created.push({ id: (await response.json()).id, headers });
  }

  const work = `work-${randomUUID()}`;
  const matches = Array.from({ length: 7 }, (_, index) => `Prepare notes ${index + 1}`);
  try {
    for (const title of matches) await create(title, work, 'HIGH');
    await create('Prepare notes low', work, 'LOW');
    await create('Prepare notes personal', 'Personal', 'HIGH');
    await create('Prepare notes done', work, 'HIGH', true);
    await create('Other title', work, 'HIGH');
    await create('Prepare notes foreign', work, 'HIGH', false, adminHeaders);

    await page.goto(uiConfig.baseUrl);
    await page.getByLabel('Username', { exact: true }).fill(account.username);
    await page.getByLabel('Password', { exact: true }).fill(account.password);
    await page.getByRole('button', { name: 'Login', exact: true }).click();
    await expect(page.getByText('11 todos in your workspace', { exact: true })).toBeVisible();

    const pageSize = page.getByLabel('Rows per page:');
    const next = page.getByRole('button', { name: /go to next page/i });
    await pageSize.selectOption('5');
    await next.click();
    await expect(page.getByText('Page 2 of 3', { exact: true })).toBeVisible();

    const tag = page.getByLabel('Filter by Tag', { exact: true });
    const priority = page.getByLabel('Filter by Priority', { exact: true });
    const title = page.getByLabel('Filter by Title', { exact: true });
    const completion = page.getByLabel('Filter by Completion Status', { exact: true });
    const moveDown = page.getByRole('button', { name: 'Move down: Prepare notes 1', exact: true });
    await tag.selectOption(work);
    await expect(page.getByText('Page 1 of 2', { exact: true })).toBeVisible();
    await expect(moveDown).toBeDisabled();
    await tag.selectOption('');
    await expect(moveDown).toBeEnabled();
    await priority.selectOption('HIGH');
    await expect(moveDown).toBeDisabled();
    await tag.selectOption(work);
    await title.fill('notes');
    await completion.selectOption('false');
    await expect(page.getByText('7 todos match your filters', { exact: true })).toBeVisible();
    await expect(page.getByText('Page 1 of 2', { exact: true })).toBeVisible();
    const titles = page.getByRole('table').locator('tbody td:first-child');
    await expect(titles).toHaveText(matches.slice(0, 5));

    await next.click();
    await expect(page.getByText('Page 2 of 2', { exact: true })).toBeVisible();
    await expect(titles).toHaveText(matches.slice(5));

    await title.fill('no task has this title');
    await expect(page.getByText(/No todos match your filters/)).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page.getByText('11 todos in your workspace', { exact: true })).toBeVisible();
    await expect(page.getByText('Page 1 of 3', { exact: true })).toBeVisible();
    for (const control of [title, completion, tag, priority]) {
      await expect(control).toHaveValue('');
    }
  } finally {
    for (const { id, headers } of created) {
      const status = await request.delete(`${api}/todos/${id}`, { headers, timeout: 5_000 })
        .then(response => response.status(), () => undefined);
      expect.soft(status, `Clean up Todo ${id}`).toBe(204);
    }
  }
});
