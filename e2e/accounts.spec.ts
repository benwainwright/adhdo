import { randomUUID } from 'node:crypto';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signIn } from './sign-in.ts';

async function expectNoViolations(page: Page) {
  const report = await new AxeBuilder({ page }).analyze();
  expect(report.violations).toEqual([]);
}

for (const width of [390, 1280]) {
  test(`only lets someone in once the administrator approves them at ${String(width)}px`, async ({
    page,
  }) => {
    const ada = { email: `ada-${randomUUID()}@example.com`, password: 'a long password' };
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });

    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    await expectNoViolations(page);
    await page.getByRole('button', { name: 'Create an account' }).click();
    await page.getByLabel('Email').fill(ada.email);
    await page.getByLabel('Password').fill(ada.password);
    await expectNoViolations(page);
    await page.getByLabel('Password').press('Enter');
    await expect(page.getByText('Thanks for registering.')).toBeVisible();

    await signIn(page, ada);
    await expect(page.getByText('waiting for an administrator')).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();

    await signIn(page);
    const approve = page.getByRole('button', { name: `Approve ${ada.email}` });
    await expect(approve).toBeVisible();
    await expectNoViolations(page);
    await approve.click();
    await expect(page.getByText(`${ada.email} can now sign in.`)).toBeVisible();
    await expect(approve).toBeHidden();
    await page.getByRole('button', { name: 'Sign out' }).click();

    await signIn(page, ada);
    await expect(page.getByText('Hello from PostgreSQL')).toBeVisible();
    await expect(page.getByText(ada.email)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Accounts' })).toBeHidden();
    await page.reload();
    await expect(page.getByText('Hello from PostgreSQL')).toBeVisible();
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    await stopMeasuring(page);
  });
}

test('refuses a wrong password and an email that is already registered', async ({ page }) => {
  await page.goto('/');
  await signIn(page, { email: 'admin@example.com', password: 'not the password' });
  await expect(page.getByText('Wrong email or password.')).toBeVisible();
  await page.getByRole('button', { name: 'Create an account' }).click();
  await page.getByRole('button', { name: 'Create an account' }).click();
  await expect(page.getByText('That email is already registered.')).toBeVisible();
});
