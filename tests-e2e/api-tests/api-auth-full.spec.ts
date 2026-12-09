import { account } from '../fixtures/accounts';
import { randomUUID } from 'crypto';
import { test, expect } from '@playwright/test';
import authData from '../api-test-data/api-auth-full.json';
import { apiConfig as config } from '../backend-config';

const API_BASE_URL = config.apiBaseUrl;

for (const fixture of authData) {
  const testData = { ...fixture, login: account(fixture.login), admin: account(fixture.admin) };
  test.describe('Complete Authentication API Tests', () => {
    test('should register a new user', { tag: '@regression' }, async ({ request }) => {
      const uniqueUsername = `${testData.register.username}-${randomUUID()}`;
      const response = await request.post(`${API_BASE_URL}/auth/register`, {
        data: {
          username: uniqueUsername,
          password: testData.register.password
        }
      });

      expect(response.status()).toBe(201);
      const responseText = await response.text();
      expect(responseText).toContain('User registered successfully');

    });

    test('should login existing user', { tag: '@regression' }, async ({ request }) => {
      const response = await request.post(`${API_BASE_URL}/auth/login`, {
        data: {
          username: testData.login.username,
          password: testData.login.password
        }
      });

      expect(response.ok()).toBeTruthy();
      const token = await response.text();
      expect(typeof token).toBe('string');
      expect(token.length).toBeGreaterThan(0);
    });

    test('should reset password for existing user', { tag: ['@regression', '@recovery'] }, async ({ request }) => {
      test.fixme(true, 'C11 email recovery is deferred; no insecure reset endpoint is migrated.');
      const response = await request.post(`${API_BASE_URL}/auth/reset-password`, {
        data: {
          username: testData.login.username,
          newPassword: testData.passwordReset.newPassword
        }
      });

      expect(response.ok()).toBeTruthy();
      const responseText = await response.text();
      expect(responseText).toContain('Password has been reset');
    });

    test('should login with new password after reset', { tag: ['@regression', '@recovery'] }, async ({ request }) => {
      test.fixme(true, 'C11 email recovery is deferred; no insecure reset endpoint is migrated.');
      const response = await request.post(`${API_BASE_URL}/auth/login`, {
        data: {
          username: testData.login.username,
          password: testData.passwordReset.newPassword
        }
      });

      expect(response.ok()).toBeTruthy();
      const token = await response.text();
      expect(typeof token).toBe('string');
      expect(token.length).toBeGreaterThan(0);
    });

    test('should reset password back to original', { tag: ['@regression', '@recovery'] }, async ({ request }) => {
      test.fixme(true, 'C11 email recovery is deferred; no insecure reset endpoint is migrated.');
      const response = await request.post(`${API_BASE_URL}/auth/reset-password`, {
        data: {
          username: testData.login.username,
          newPassword: testData.login.password
        }
      });

      expect(response.ok()).toBeTruthy();
      const responseText = await response.text();
      expect(responseText).toContain('Password has been reset');
    });

    test.describe('Admin user approval flow', () => {
      // Every test owns its registration, approval, and login state, including retries.
      async function registerPendingUser(request: import('@playwright/test').APIRequestContext) {
        const username = `pending-approval-applicant-${randomUUID()}`;
        const registration = await request.post(`${API_BASE_URL}/auth/register`, {
          data: { username, password: testData.register.password }
        });
        expect(registration.status()).toBe(201);
        const login = await request.post(`${API_BASE_URL}/auth/login`, {
          data: testData.admin
        });
        expect(login.ok()).toBeTruthy();
        const headers = { Authorization: `Bearer ${await login.text()}` };
        const pending = await request.get(`${API_BASE_URL}/admin/pending-users`, { headers });
        expect(pending.ok()).toBeTruthy();
        const user = (await pending.json()).find((item: any) => item.username === username);
        expect(user, 'The independently registered fixture must be pending').toBeTruthy();
        return { username, id: user.id, headers };
      }

      test('admin should approve registered user', { tag: '@regression' }, async ({ request }) => {
        const user = await registerPendingUser(request);
        const approval = await request.post(`${API_BASE_URL}/admin/approve-user/${user.id}`, {
          headers: user.headers
        });
        expect(approval.ok()).toBeTruthy();
        const pending = await request.get(`${API_BASE_URL}/admin/pending-users`, { headers: user.headers });
        expect(pending.ok()).toBeTruthy();
        expect((await pending.json()).some((item: any) => item.id === user.id)).toBe(false);
      });

      test('approved user should be able to login', { tag: '@regression' }, async ({ request }) => {
        const user = await registerPendingUser(request);
        const approval = await request.post(`${API_BASE_URL}/admin/approve-user/${user.id}`, {
          headers: user.headers
        });
        expect(approval.ok()).toBeTruthy();
        const response = await request.post(`${API_BASE_URL}/auth/login`, {
          data: { username: user.username, password: testData.register.password }
        });
        expect(response.ok()).toBeTruthy();
        expect((await response.text()).length).toBeGreaterThan(0);
      });
    });
  });
}
