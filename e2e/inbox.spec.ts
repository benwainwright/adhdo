import { randomUUID } from 'node:crypto';
import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signIn } from './sign-in.ts';

for (const width of [390, 1280]) {
  test(`captures a thought and keeps it after a reload at ${String(width)}px`, async ({ page }) => {
    const thought = `book dentist ${randomUUID()}`;
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await signIn(page);
    await page.getByLabel('What’s on your mind?').fill(thought);
    await page.keyboard.press('Enter');
    await expect(page.getByText('Saved to your inbox.')).toBeVisible();
    await expect(page.getByLabel('What’s on your mind?')).toHaveValue('');
    await expect(page.getByLabel('What’s on your mind?')).toBeFocused();
    await expect(page.getByRole('listitem').filter({ hasText: thought })).toHaveCount(1);
    const report = await new AxeBuilder({ page }).analyze();
    expect(report.violations).toEqual([]);
    await page.reload();
    await expect(page.getByRole('listitem').filter({ hasText: thought })).toHaveCount(1);
    await stopMeasuring(page);
  });
}

test('keeps a thought that couldn’t be saved until it can be', async ({ page }) => {
  const thought = `clean bathroom ${randomUUID()}`;
  await page.goto('/');
  await signIn(page);
  await expect(page.getByRole('heading', { name: 'Inbox' })).toBeVisible();
  await page.route('**/api/inbox', (route) => route.abort());
  await page.getByLabel('What’s on your mind?').fill(thought);
  await page.getByRole('button', { name: 'Add' }).click();
  const saveAgain = page.getByRole('button', { name: `Save again: ${thought}` });
  await expect(saveAgain).toBeVisible();
  const report = await new AxeBuilder({ page }).analyze();
  expect(report.violations).toEqual([]);
  await page.unroute('**/api/inbox');
  await saveAgain.click();
  await expect(page.getByText('Saved to your inbox.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('listitem').filter({ hasText: thought })).toHaveCount(1);
});
