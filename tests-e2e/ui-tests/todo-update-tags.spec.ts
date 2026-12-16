import { withAccount } from '../fixtures/accounts';
import { test, expect } from '@playwright/test';
import loginUsers from '../test-data/login-users.json';
import { uiConfig as config } from '../backend-config';

import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { CreateTodoPage } from '../pages/CreateTodoPage';
import { UpdateTodoPage } from '../pages/UpdateTodoPage';

/**
 * E2E test: verify adding & replacing tags on an existing Todo using the TagInput UI.
 * Re-uses the first predefined test user in login-users.json.
 */
const user = withAccount(loginUsers[0]);

test.describe('Todo – update tags flow', () => {
  test('existing user can add & replace tags on a todo', async ({ page }) => {
    const loginPage   = new LoginPage(page, config.baseUrl);
    const homePage    = new HomePage(page, config.baseUrl);
    const createPage  = new CreateTodoPage(page, config.baseUrl);
    const updatePage  = new UpdateTodoPage(page, config.baseUrl);

    /* 1) Login */
    await loginPage.goto();
    await loginPage.login(user.username, user.password);

    /* 2) Create a todo without tags (unique title) */
    const uniqueSuffix = Date.now().toString().slice(-6);
    const baseTitle    = `Review release labels ${uniqueSuffix}`;

    await createPage.goto();
    await createPage.createTodo(baseTitle, 'definite', false, new Date().toISOString().slice(0,16));

    /* 3) Add tags ["urgent","critical"] */
    await updatePage.goto();
    await updatePage.editTodoFromModel({ id: -1, title: baseTitle, _uiOldTitle: baseTitle, tags: ['urgent', 'critical'] });

    const todoRow = page.getByRole('row').filter({
      has: page.getByRole('cell', { name: baseTitle, exact: true }),
    });
    await expect(todoRow).toBeVisible();
    await expect(todoRow.getByText('urgent', { exact: true })).toBeVisible();
    await expect(todoRow.getByText('critical', { exact: true })).toBeVisible();

    /* 4) Replace with single tag ["home"] */
    await updatePage.goto();
    await updatePage.editTodoFromModel({ id: -1, title: baseTitle, _uiOldTitle: baseTitle, tags: ['home'] });

    await expect(todoRow.getByText('home', { exact: true })).toBeVisible();
    await expect(todoRow.getByText('urgent', { exact: true })).toHaveCount(0);
    await expect(todoRow.getByText('critical', { exact: true })).toHaveCount(0);
  });
});
