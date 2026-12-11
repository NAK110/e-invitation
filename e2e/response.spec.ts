import { expect, test } from '@playwright/test';

test('a listed guest responds and the host sees it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open invitation' }).click();
  await expect(page.locator('[data-cover]')).toBeHidden();

  await page.getByRole('combobox', { name: 'Your name' }).fill('Vanna');
  await page.getByRole('option', { name: 'Vanna Prak' }).click();
  await page.getByText("Yes, I'll be there").click();
  await page
    .getByRole('textbox', { name: /Food allergies/ })
    .fill('No peanuts');
  await page.getByRole('button', { name: 'Send response' }).click();

  await expect(page.getByText('See you there, Vanna Prak.')).toBeVisible();

  await page.goto('/host');
  await page.getByLabel('Host password').fill('lumen-demo');
  await page.getByRole('button', { name: 'Sign in' }).click();

  const row = page.getByRole('row', { name: /Vanna Prak/ });
  await expect(row).toContainText('Attending');
  await expect(row).toContainText('No peanuts');
});

test('a guest missing from the list responds as a walk-in', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open invitation' }).click();

  await page.getByRole('button', { name: "My name isn't listed" }).click();
  await page.getByRole('textbox', { name: 'Your name' }).fill('Sam Walker');
  await page.getByText("Sorry, I can't").click();
  await page.getByRole('button', { name: 'Send response' }).click();

  await expect(page.getByText("We'll miss you, Sam Walker.")).toBeVisible();
});

test('the form explains what is missing', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Open invitation' }).click();
  await page.getByRole('button', { name: 'Send response' }).click();

  await expect(page.getByText('Let us know if you can come')).toBeVisible();
  await expect(
    page.getByText('Pick your name from the list, or type it if it is missing')
  ).toBeVisible();
});
