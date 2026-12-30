import { expect, test } from '@playwright/test';
import { captureThought } from './capture-thought.ts';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';

const DAY = 86_400_000;

for (const width of [390, 1280]) {
  test(`captures a thought and sorts it later at ${String(width)}px`, async ({ page, request }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    const adding = page.getByRole('button', { name: 'Add a thought' });
    await adding.click();
    await page.getByLabel('What’s on your mind?').fill('half a thought');
    await expectAccessible(page);
    await page.keyboard.press('Escape');
    await expect(adding).toBeFocused();
    await adding.click();
    await expect(page.getByLabel('What’s on your mind?')).toHaveValue('half a thought');
    await page.getByRole('button', { name: 'Cancel' }).click();
    for (const thought of ['book dentist', 'gift idea', 'old errand']) {
      await captureThought(page, thought);
    }
    await page.goto('/inbox');
    const inbox = page.getByRole('list', { name: 'Inbox' });
    await expect(inbox.getByRole('listitem')).toHaveText([/book dentist/]);
    await expectAccessible(page);

    await page.getByRole('button', { name: 'Medium: book dentist' }).click();
    await expect(page.getByText('Now a task.')).toBeVisible();
    await page.getByRole('button', { name: 'Keep as a note: gift idea' }).click();
    await expect(page.getByText('Kept as a note.', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Discard: old errand' }).click();
    await expect(page.getByText('Discarded.')).toBeVisible();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByRole('button', { name: 'Discard: old errand' })).toBeVisible();

    await page.getByRole('button', { name: 'More: old errand' }).click();
    await page.getByRole('button', { name: 'Make it a task with details: old errand' }).click();
    await expect(page.getByLabel('Title')).toHaveValue('old errand');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.reload();
    await expect(inbox.getByRole('listitem')).toHaveText([/old errand/]);
    await expect(page.getByRole('button', { name: 'Back to inbox: gift idea' })).toBeVisible();
    await page.getByRole('link', { name: 'Tasks', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'book dentist' })).toBeVisible();
    await stopMeasuring(page);
  });

  test(`sorts a full inbox a few at a time at ${String(width)}px`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    for (const text of ['one', 'two', 'three', 'four', 'five']) {
      const sent = await page.request.post('/api/inbox', {
        data: { id: crypto.randomUUID(), text },
      });
      expect(sent.ok()).toBe(true);
    }
    await page.clock.setFixedTime(Date.now() + 2 * DAY);
    await page.goto('/');
    await page.getByRole('button', { name: 'Medium', exact: true }).click();
    const reminder = page.getByRole('region', { name: 'Still in your inbox' });
    await expect(reminder).toContainText('5 things are waiting');
    await expectAccessible(page);
    await reminder.getByRole('link', { name: 'Sort a few' }).click();

    await page.getByRole('button', { name: 'Quick: one' }).click();
    await page.getByRole('button', { name: 'Skip for now: two' }).click();
    await page.getByRole('button', { name: 'Discard: three' }).click();
    await expect(page.getByText(/^That’s plenty for now/)).toBeVisible();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Sort a few more' }).click();
    await expect(page.getByRole('button', { name: 'Quick: four' })).toBeVisible();
    await page.getByRole('button', { name: 'See all 3' }).click();
    const items = page.getByRole('list', { name: 'Inbox' }).getByRole('listitem');
    await expect(items).toHaveText([/four/, /five/, /two/]);
    await expectAccessible(page);
  });
}

test('keeps a thought that couldn’t be saved until it can be', async ({ page, request }) => {
  await signInAsNewPerson(page, request);
  await page.route('**/api/inbox', (route) => route.abort());
  await page.getByRole('button', { name: 'Add a thought' }).click();
  await page.getByLabel('What’s on your mind?').fill('clean bathroom');
  await page.getByRole('button', { name: 'Add to inbox' }).click();
  await page.getByRole('button', { name: 'Add a thought, 1 not saved' }).click();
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
  await page.getByRole('button', { name: 'Add to inbox' }).click();
  await expect(page.getByText('Saved to your inbox.')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Add a thought' })).toBeVisible();
  await expect(field).toBeHidden();
  await page.goto('/?capture');
  await expect(field).toBeFocused();
});
