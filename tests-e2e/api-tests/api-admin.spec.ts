import { withAccount } from '../fixtures/accounts';
import { randomUUID } from 'crypto';
import { test, expect } from '@playwright/test';
import adminData from '../api-test-data/api-admin.json';
import { apiConfig as config } from '../backend-config';

for (const fixture of adminData) {
  const admin = withAccount(fixture);
  test.describe(`Admin API tests for ${admin.username}`, () => {
    let authToken: string;

    test.beforeEach(async ({ request }) => {
      // Login as admin and get token
      const loginResponse = await request.post(`${config.apiBaseUrl}/auth/login`, {
        data: {
          username: admin.username,
          password: admin.password
        }
      });
      expect(loginResponse.ok()).toBeTruthy();
      authToken = await loginResponse.text();
    });

    test('should get all users', { tag: '@regression' }, async ({ request }) => {
      const response = await request.get(`${config.apiBaseUrl}/admin/all-users`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });

      expect(response.ok()).toBeTruthy();
      const users = await response.json();
      expect(Array.isArray(users)).toBeTruthy();
    });

    test('should get pending users', { tag: '@regression' }, async ({ request }) => {
      const response = await request.get(`${config.apiBaseUrl}/admin/pending-users`, {
        headers: {
          'Authorization': `Bearer ${authToken}`
        }
      });

      expect(response.ok()).toBeTruthy();
      const pendingUsers = await response.json();
      expect(Array.isArray(pendingUsers)).toBeTruthy();
    });

    test('should approve user by id', { tag: '@regression' }, async ({ request }) => {
      const username = `admin-approval-${randomUUID()}`;
      const registered = await request.post(`${config.apiBaseUrl}/auth/register`, {
        data: { username, password: 'Synthetic-password-123' }
      });
      expect(registered.status()).toBe(201);
      const headers = { Authorization: `Bearer ${authToken}` };
      const pendingResponse = await request.get(`${config.apiBaseUrl}/admin/pending-users`, { headers });
      expect(pendingResponse.ok()).toBeTruthy();
      const user = (await pendingResponse.json()).find((item: any) => item.username === username);
      expect(user, 'The test-owned pending fixture must exist').toBeTruthy();
      const approved = await request.post(`${config.apiBaseUrl}/admin/approve-user/${user.id}`, { headers });
      expect(approved.ok()).toBeTruthy();
      const login = await request.post(`${config.apiBaseUrl}/auth/login`, {
        data: { username, password: 'Synthetic-password-123' }
      });
      expect(login.ok()).toBeTruthy();
    });
  });
}
