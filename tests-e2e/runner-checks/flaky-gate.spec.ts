import { test, expect } from '@playwright/test';

// An intentional failure/retry is confined to the opt-in runner-check configuration.
test('gate control fails once then passes on retry', async ({ page }, info) => {
  await page.setContent('<button>Retry control</button>');
  await expect(page.getByRole('button', { name: 'Retry control' })).toBeVisible();
  expect(info.retry, 'Intentional first-attempt failure used to validate the gate').toBe(1);
});
