import { expect, type Page } from '@playwright/test';

export async function openMenu(page: Page, subject: string) {
  const more = page.getByRole('button', { name: `More: ${subject}`, exact: true });
  const entry = more.locator('xpath=ancestor::*[self::li or self::article][1]');
  await entry.getByText(subject, { exact: true }).first().click({ button: 'right' });
  const menu = page.getByRole('menu', { name: `Actions for ${subject}`, exact: true });
  await expect(menu).toBeVisible();
  return menu;
}

export async function chooseFromMenu(page: Page, ...choice: readonly [string, string]) {
  const [subject, label] = choice;
  const menu = await openMenu(page, subject);
  await menu.getByRole('menuitem', { name: label, exact: true }).click();
  await expect(menu).toBeHidden();
}
