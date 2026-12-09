import { withAccount } from '../fixtures/accounts';
import { randomUUID } from 'crypto';
import { test, expect, APIRequestContext } from '@playwright/test';
import todoData from '../api-test-data/api-todos.json';
import { apiConfig as config } from '../backend-config';

for (const fixture of todoData) {
  const userData = withAccount(fixture);
  test.describe(`Todo API tests for ${userData.username}`, () => {
    let headers: { Authorization: string };
    let ownedIds: number[];
    test.beforeEach(async ({ request }) => {
      ownedIds = [];
      const login = await request.post(`${config.apiBaseUrl}/auth/login`, {
        data: { username: userData.username, password: userData.password }
      });
      expect(login.ok()).toBeTruthy();
      headers = { Authorization: `Bearer ${await login.text()}` };
    });
    test.afterEach(async ({ request }) => {
      for (const id of ownedIds) {
        const removed = await request.delete(`${config.apiBaseUrl}/todos/${id}`, { headers });
        expect([204, 404]).toContain(removed.status());
      }
    });
    async function createOwnedTodo(request: APIRequestContext) {
      const title = `${userData.todos[0].title} [${randomUUID()}]`;
      const response = await request.post(`${config.apiBaseUrl}/todos`, { headers, data: { title } });
      expect(response.ok()).toBeTruthy();
      const saved = await response.json();
      expect(saved.id).toBeGreaterThan(0);
      ownedIds.push(saved.id);
      return { ...saved, expectedTitle: title };
    }
    test('should create a new todo', { tag: '@regression' }, async ({ request }) => {
      const saved = await createOwnedTodo(request);
      expect(saved.title).toBe(saved.expectedTitle);
      expect(saved.completed).toBe(false);
    });
    test('should get all todos', { tag: '@regression' }, async ({ request }) => {
      const saved = await createOwnedTodo(request);
      const response = await request.get(`${config.apiBaseUrl}/todos`, { headers });
      expect(response.ok()).toBeTruthy();
      expect(await response.json()).toEqual(expect.arrayContaining([
        expect.objectContaining({ id: saved.id, title: saved.expectedTitle })
      ]));
    });
    test('should get todo by id', { tag: '@regression' }, async ({ request }) => {
      const saved = await createOwnedTodo(request);
      const response = await request.get(`${config.apiBaseUrl}/todos/${saved.id}`, { headers });
      expect(response.ok()).toBeTruthy();
      expect(await response.json()).toMatchObject({ id: saved.id, title: saved.expectedTitle });
    });
    test('should update todo', { tag: '@regression' }, async ({ request }) => {
      const saved = await createOwnedTodo(request);
      const title = `Reviewed ${saved.expectedTitle}`;
      const response = await request.put(`${config.apiBaseUrl}/todos/${saved.id}`, {
        headers, data: { title, completed: true }
      });
      expect(response.ok()).toBeTruthy();
      expect(await response.json()).toMatchObject({ id: saved.id, title, completed: true });
    });
    test('should delete todo', { tag: '@regression' }, async ({ request }) => {
      const saved = await createOwnedTodo(request);
      const response = await request.delete(`${config.apiBaseUrl}/todos/${saved.id}`, { headers });
      expect(response.status()).toBe(204);
      const missing = await request.get(`${config.apiBaseUrl}/todos/${saved.id}`, { headers });
      expect(missing.status()).toBe(404);
    });
  });
}
