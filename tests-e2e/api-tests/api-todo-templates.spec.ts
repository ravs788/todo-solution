import { randomUUID } from 'node:crypto';
import { expect, test, type APIRequestContext } from '@playwright/test';
import { apiConfig } from '../backend-config';
import { administrator, taskOwner } from '../fixtures/accounts';

const api = apiConfig.apiBaseUrl;
const templates = `${api}/todo-templates`;

let cleanup: { headers: { Authorization: string }; urls: Set<string> } | undefined;
test.afterEach(async ({ request }) => {
  const owned = cleanup;
  cleanup = undefined;
  if (!owned) return;
  await Promise.all([...owned.urls].map(async url => {
    const status = await request.delete(url, { headers: owned.headers, timeout: 5_000 })
      .then(response => response.status(), () => undefined);
    expect.soft(status, `Clean up ${new URL(url).pathname}`).toBe(204);
  }));
});

async function signIn(request: APIRequestContext, account: typeof taskOwner) {
  const response = await request.post(`${api}/auth/login`, { data: account });
  expect(response.status()).toBe(200);
  return { Authorization: `Bearer ${await response.text()}` };
}

test('Todo templates copy reusable fields and enforce owner access', { tag: '@regression' }, async ({ request }) => {
  const owner = await signIn(request, taskOwner);
  const other = await signIn(request, administrator);
  const name = `Template ${randomUUID()}`;
  const fields = { title: 'Prepare release', activityType: 'definite', priority: 'HIGH', tags: ['work'] };
  const pending = { username: `pending-template-${randomUUID()}`, password: 'Pending-template-test' };
  expect((await request.post(`${api}/auth/register`, { data: pending })).status()).toBe(201);
  expect((await request.post(`${api}/auth/login`, { data: pending })).status()).toBe(401);
  const source = await request.post(`${api}/todos`, {
    headers: owner,
    data: {
      ...fields, completed: true, startDate: '2025-01-01T10:00:00Z', endDate: '2025-01-02T10:00:00Z',
      reminderAt: '2099-01-01T10:00:00Z'
    }
  });
  expect(source.status()).toBe(200);
  const sourceTodo = await source.json();
  const sourceUrl = `${api}/todos/${sourceTodo.id}`;
  cleanup = { headers: owner, urls: new Set([sourceUrl]) };
  const sourceBefore = await request.get(sourceUrl, { headers: owner });
  expect(sourceBefore.status()).toBe(200);
  const storedSource = await sourceBefore.json();
  const save = { sourceTodoId: sourceTodo.id, name };
  expect((await request.post(templates, { data: save })).status()).toBe(403);
  expect((await request.post(templates, { headers: other, data: save })).status()).toBe(404);
  expect((await request.post(templates, { headers: owner, data: { ...save, name: ' ' } })).status()).toBe(400);

  const created = await request.post(templates, { headers: owner, data: save });
  expect(created.status()).toBe(201);
  const template = await created.json();
  const templateUrl = `${templates}/${template.id}`;
  cleanup.urls.add(templateUrl);
  expect(template).toEqual({ id: expect.any(Number), name, ...fields });

  const ownerList = await request.get(templates, { headers: owner });
  expect(ownerList.status()).toBe(200);
  expect(await ownerList.json()).toContainEqual(template);
  const otherList = await request.get(templates, { headers: other });
  expect(otherList.status()).toBe(200);
  expect(await otherList.json()).not.toContainEqual(expect.objectContaining({ id: template.id }));
  const replacement = { ...fields, name: 'Updated template', title: 'New reusable title', tags: [' New ', 'new', ''] };
  expect((await request.get(templateUrl, { headers: other })).status()).toBe(404);
  expect((await request.put(templateUrl, { headers: other, data: replacement })).status()).toBe(404);
  expect((await request.delete(templateUrl, { headers: other })).status()).toBe(404);
  expect((await request.put(templateUrl, { headers: owner, data: { ...replacement, title: ' ' } })).status()).toBe(400);
  expect((await request.put(templateUrl, { headers: owner, data: { ...replacement, priority: 'urgent' } })).status()).toBe(400);
  const unchanged = await request.get(templateUrl, { headers: owner });
  expect(unchanged.status()).toBe(200);
  expect(await unchanged.json()).toEqual(template);

  const edited = await request.put(templateUrl, { headers: owner, data: replacement });
  expect(edited.status()).toBe(200);
  expect(await edited.json()).toEqual({ id: template.id, ...replacement, tags: ['new'] });
  const removed = await request.delete(templateUrl, { headers: owner });
  expect(removed.status()).toBe(204);
  cleanup.urls.delete(templateUrl);
  expect((await request.get(templateUrl, { headers: owner })).status()).toBe(404);

  const retained = await request.get(sourceUrl, { headers: owner });
  expect(retained.status()).toBe(200);
  expect(await retained.json()).toEqual(storedSource);
});
