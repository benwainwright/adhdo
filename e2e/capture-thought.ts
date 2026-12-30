import { expect, type Page } from '@playwright/test';

export async function captureThought(page: Page, thought: string) {
  await page.getByRole('button', { name: 'Add a thought' }).click();
  const field = page.getByLabel('What’s on your mind?');
  await expect(field).toBeFocused();
  await field.fill(thought);
  await page.keyboard.press('Enter');
  await expect(page.getByText('Saved to your inbox.')).toBeVisible();
  await expect(field).toBeHidden();
}
