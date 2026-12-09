import { administrator } from '../fixtures/accounts';
import { randomUUID } from 'crypto';
import { test, expect } from '@playwright/test';
import { RegisterUserPage } from '../pages/RegisterUserPage';
import { LoginPage } from '../pages/LoginPage';
import { AdminPanelPage } from '../pages/AdminPanelPage';
import { HomePage } from '../pages/HomePage';
import testData from '../test-data/user-registration-approval.json';
import { apiConfig, uiConfig } from '../backend-config';

const ownedApplicants = new Set<string>();
let adminHeaders: { Authorization: string } | undefined;
test.afterEach(async ({ request }) => {
  if (!adminHeaders || !ownedApplicants.size) return;
  const pending = await request.get(`${apiConfig.apiBaseUrl}/admin/pending-users`, { headers: adminHeaders });
  expect(pending.ok()).toBeTruthy();
  for (const applicant of await pending.json()) {
    if (!ownedApplicants.has(applicant.username)) continue;
    const approval = await request.post(`${apiConfig.apiBaseUrl}/admin/approve-user/${applicant.id}`, { headers: adminHeaders });
    expect(approval.ok()).toBeTruthy();
  }
  ownedApplicants.clear();
});

test('should register a new user, approve using admin, and login as the new user @smoke @regression', async ({ page, request }) => {
  const viewport = page.viewportSize();
  test.skip(!!viewport && viewport.width <= 768, 'This registration navigation scenario currently covers desktop viewports.');
  ownedApplicants.clear();
  const adminLogin = await request.post(`${apiConfig.apiBaseUrl}/auth/login`, {
    data: { username: administrator.username, password: administrator.password }
  });
  expect(adminLogin.ok()).toBeTruthy();
  adminHeaders = { Authorization: `Bearer ${await adminLogin.text()}` };
  // A fresh backend must also exercise pagination, regardless of pre-existing accounts.
  for (let index = 1; index <= 6; index++) {
    const username = `queued-applicant-${index}-${randomUUID()}`;
    ownedApplicants.add(username);
    const queued = await request.post(`${apiConfig.apiBaseUrl}/auth/register`, {
      data: { username, password: testData.newUserPassword }
    });
    expect(queued.status()).toBe(201);
  }
  const username = `approval-applicant-${randomUUID()}`;
  ownedApplicants.add(username);
  const login = new LoginPage(page, uiConfig.baseUrl);
  await login.goto();
  await login.clickRegister();
  await new RegisterUserPage(page, uiConfig.baseUrl).register(username, testData.newUserPassword, testData.newUserPassword);
  expect(await login.login(administrator.username, administrator.password)).toBe(true);
  const admin = new AdminPanelPage(page, uiConfig.baseUrl);
  await admin.goto();
  await admin.setView('PENDING');
  await expect(admin.tableRows.filter({ has: page.getByRole('cell', { name: username, exact: true }) })).toHaveCount(0);
  await expect(admin.nextButton).toBeEnabled();
  await admin.approveUser(username);
  await new HomePage(page, uiConfig.baseUrl).logout();
  await expect(login.usernameInput).toBeVisible();
  expect(await login.login(username, testData.newUserPassword)).toBe(true);
  await page.goto(uiConfig.baseUrl);
  await expect(page.locator('h2.todo-list-title')).toHaveText('Todo List');
});
