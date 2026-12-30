import { expect, test } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';

for (const width of [390, 1280]) {
  test(`captures a thought and sorts it later at ${String(width)}px`, async ({ page, request }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    const field = page.getByLabel('What’s on your mind?');
    for (const thought of ['book dentist', 'gift idea', 'old errand']) {
      await field.fill(thought);
      await page.keyboard.press('Enter');
      await expect(page.getByText('Saved to your inbox.')).toBeVisible();
      await expect(field).toHaveValue('');
      await expect(field).toBeFocused();
    }
    await page.goto('/inbox');
    const inbox = page.getByRole('list', { name: 'Inbox' });
    await expect(inbox.getByRole('listitem')).toHaveCount(3);
    await expectAccessible(page);

    await page.getByRole('button', { name: 'Keep as a note: gift idea' }).click();
    await expect(page.getByText('Kept as a note.', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Discard: old errand' }).click();
    await expect(page.getByText('Discarded.')).toBeVisible();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByRole('button', { name: 'Discard: old errand' })).toBeVisible();

    await page.getByRole('button', { name: 'Make it a task: book dentist' }).click();
    await expect(page.getByLabel('Title')).toHaveValue('book dentist');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Save task' }).click();
    await expect(page.getByText('Now a task.')).toBeVisible();
    await page.reload();
    await expect(inbox.getByRole('listitem')).toHaveText([/old errand/]);
    await expect(page.getByRole('button', { name: 'Back to inbox: gift idea' })).toBeVisible();
    await page.getByRole('link', { name: 'Tasks', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'book dentist' })).toBeVisible();
    await stopMeasuring(page);
  });
}

test('keeps a thought that couldn’t be saved until it can be', async ({ page, request }) => {
  await signInAsNewPerson(page, request);
  await page.route('**/api/inbox', (route) => route.abort());
  await page.getByLabel('What’s on your mind?').fill('clean bathroom');
  await page.getByRole('button', { name: 'Add' }).click();
  const saveAgain = page.getByRole('button', { name: 'Save again: clean bathroom' });
  await expect(saveAgain).toBeVisible();
  await expectAccessible(page);
  await page.unroute('**/api/inbox');
  await saveAgain.click();
  await expect(page.getByText('Saved to your inbox.')).toBeVisible();
  await page.goto('/inbox');
  await expect(page.getByRole('button', { name: 'Discard: clean bathroom' })).toBeVisible();
});

test('keeps something shared from another app only once it’s added', async ({ page, request }) => {
  await signInAsNewPerson(page, request);
  await page.goto('/?title=Soup&url=https%3A%2F%2Fexample.com%2Fsoup');
  const field = page.getByLabel('What’s on your mind?');
  await expect(field).toHaveValue('Soup https://example.com/soup');
  await expect(field).toBeFocused();
  await expectAccessible(page);
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.getByText('Saved to your inbox.')).toBeVisible();
  await page.reload();
  await expect(field).toHaveValue('');
  await page.goto('/?capture');
  await expect(field).toBeFocused();
});
