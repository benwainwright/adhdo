import { expect, type Page } from '@playwright/test';

const BEHIND_MORE = new Set(['Projects', 'Responsibilities', 'Settings']);

export async function visit(page: Page, name: string) {
  const menu = page.getByRole('navigation', { name: 'Main' });
  await expect(menu).toBeVisible();
  const more = menu.getByRole('button', { name: 'More', exact: true });
  if (BEHIND_MORE.has(name) && (await more.isVisible())) {
    await more.click();
  }
  await menu.getByRole('link', { name, exact: true }).click();
  await expect(page.getByRole('heading', { name, exact: true, level: 1 })).toBeVisible();
}
