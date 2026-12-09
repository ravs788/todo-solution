import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for user registration ("Sign up"/"Register" page).
 * Adjust selectors and field names/ids/placeholders as needed for your app.
 */
export class RegisterUserPage {
  readonly page: Page;
  readonly baseUrl: string;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly registerButton: Locator;
  readonly logoImg: Locator;
  readonly backToLoginButton: Locator;

  constructor(page: Page, baseUrl: string) {
    this.page = page;
    this.baseUrl = baseUrl;
    this.usernameInput = page.getByPlaceholder('Your username');
    this.passwordInput = page.getByPlaceholder('Choose password');
    this.confirmPasswordInput = page.getByPlaceholder('Repeat password');
    this.registerButton = page.getByRole('button', { name: 'Register' });
    this.logoImg = page.getByAltText('Logo');
    this.backToLoginButton = page.getByRole('button', { name: /back to login/i });
  }

  async goto() {
    await this.page.goto(this.baseUrl + '/register');
    await this.page.waitForLoadState('networkidle');
    await this.usernameInput.waitFor({ state: 'visible', timeout: 5000 });
  }

  async register(username: string, password: string, confirmPassword: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(confirmPassword);
    const [response] = await Promise.all([
      this.page.waitForResponse(response => new URL(response.url()).pathname === '/api/auth/register' && response.request().method() === 'POST'),
      this.registerButton.click()
    ]);
    expect(response.status()).toBe(201);
    await expect(this.page.locator('#login-username')).toBeVisible();
  }

  async clickBackToLogin() {
    await this.backToLoginButton.click();
  }
}
