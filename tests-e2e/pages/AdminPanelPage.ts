import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the Admin Panel page (all users listing).
 * Searches pending and active users across the rendered pagination.
 */
export class AdminPanelPage {
  readonly page: Page;
  readonly baseUrl: string;
  readonly logoImg: Locator;
  readonly header: Locator;
  readonly usersTable: Locator;
  readonly tableRows: Locator;
  readonly viewSelect: Locator;
  readonly prevButton: Locator;
  readonly nextButton: Locator;

  constructor(page: Page, baseUrl: string) {
    this.page = page;
    this.baseUrl = baseUrl;
    this.logoImg = page.getByAltText('Logo');
    this.header = page.locator('h2', { hasText: 'Admin Panel – All Users' });
    this.usersTable = page.locator('table');
    this.tableRows = this.usersTable.locator('tbody tr');
    this.viewSelect = page.locator('select');
    this.prevButton = page.getByRole('button', { name: 'Prev' });
    this.nextButton = page.getByRole('button', { name: 'Next' });
  }

  async goto() {
    const [response] = await Promise.all([
      this.page.waitForResponse(response => new URL(response.url()).pathname === '/api/admin/all-users' && response.request().method() === 'GET'),
      this.page.goto(this.baseUrl + '/admin')
    ]);
    expect(response.ok()).toBeTruthy();
    await expect(this.header).toBeVisible();
    await expect(this.page.getByText('Loading...', { exact: true })).toBeHidden();
  }

  async setView(viewValue: "ACTIVE" | "PENDING") {
    const changed = await this.viewSelect.inputValue() !== viewValue;
    await this.viewSelect.selectOption(viewValue);
    await expect(this.viewSelect).toHaveValue(viewValue);
    await expect(this.page.getByText('Loading...', { exact: true })).toBeHidden();
    const pager = this.page.getByText(/^Page \d+ of \d+$/);
    if (changed && await pager.count()) await expect(pager).toHaveText(/^Page 1 of \d+$/);
  }

  async getUserRows() {
    return this.tableRows;
  }

  async getUserInfoAt(rowIdx: number) {
    const row = this.tableRows.nth(rowIdx);
    const username = await row.locator('td').nth(0).innerText();
    const status = await row.locator('td').nth(1).innerText();
    const action = await row.locator('td').nth(2).innerText();
    return { username, status, action };
  }

  /** Searches the current view from its first page, using exact usernames. */
  async findRowByUsernameAcrossPages(username: string): Promise<Locator | null> {
    const pager = this.page.getByText(/^Page \d+ of \d+$/);
    const move = async (button: Locator) => {
      const previous = await pager.innerText();
      await button.click();
      await expect(pager).not.toHaveText(previous);
    };
    while (await this.prevButton.count() && await this.prevButton.isEnabled()) {
      await move(this.prevButton);
    }
    const row = this.tableRows.filter({ has: this.page.getByRole('cell', { name: username, exact: true }) });
    while (true) {
      if (await row.count()) return row;
      if (!await this.nextButton.count() || await this.nextButton.isDisabled()) return null;
      await move(this.nextButton);
    }
  }

  /** Approves the exact pending account and verifies its active row across pages. */
  async approveUser(username: string): Promise<void> {
    await this.setView('PENDING');
    const pending = await this.findRowByUsernameAcrossPages(username);
    if (!pending) throw new Error(`User "${username}" not found across pending pages`);
    await expect(pending.getByRole('cell', { name: 'PENDING', exact: true })).toBeVisible();
    const [response] = await Promise.all([
      this.page.waitForResponse(response => /\/api\/admin\/approve-user\/\d+$/.test(new URL(response.url()).pathname) && response.request().method() === 'POST'),
      pending.getByRole('button', { name: 'Approve', exact: true }).click()
    ]);
    expect(response.ok()).toBeTruthy();
    await expect(this.page.getByText('User approved', { exact: true })).toBeVisible();
    await this.setView('ACTIVE');
    const active = await this.findRowByUsernameAcrossPages(username);
    if (!active) throw new Error(`Approved user "${username}" not found across active pages`);
    await expect(active.getByRole('cell', { name: 'ACTIVE', exact: true })).toBeVisible();
  }
}
