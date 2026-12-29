import type { Page } from '@playwright/test';

export const ADMIN = { email: 'admin@example.com', password: 'local-admin-only' };

export async function signIn(page: Page, { email, password } = ADMIN) {
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
}
