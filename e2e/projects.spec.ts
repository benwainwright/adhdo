import { expect, test } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';

for (const width of [390, 1280]) {
  test(`moves a project along one step at a time at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await page.getByLabel('What’s on your mind?').fill('build shelves');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Saved to your inbox.')).toBeVisible();
    await page.getByRole('link', { name: 'Inbox', exact: true }).click();
    await page.getByRole('button', { name: 'More: build shelves' }).click();
    await page.getByRole('button', { name: 'Make it a project: build shelves' }).click();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Save project' }).click();
    await expect(page.getByText('Now a project.')).toBeVisible();

    await page.getByRole('link', { name: 'Projects', exact: true }).click();
    await expect(page.getByText('What’s the next small step?')).toBeVisible();
    await page.getByRole('button', { name: 'Add a step: build shelves' }).click();
    await page.getByLabel('Title').fill('Measure the alcove');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Save step' }).click();
    await expect(page.getByRole('button', { name: 'Done: Measure the alcove' })).toBeVisible();
    await expect(page.getByText('What’s the next small step?')).toBeHidden();

    await page.getByRole('button', { name: 'Pause: build shelves' }).click();
    await expect(page.getByRole('region', { name: 'Paused' })).toContainText('build shelves');
    await expectAccessible(page);
    await page.getByRole('link', { name: 'Tasks', exact: true }).click();
    const paused = page.getByRole('region', { name: 'In a paused project' });
    await expect(paused).toContainText('Part of build shelves');

    await page.getByRole('link', { name: 'Projects', exact: true }).click();
    await page.getByRole('button', { name: 'Resume: build shelves' }).click();
    await expect(page.getByRole('region', { name: 'Active' })).toContainText('build shelves');
    await page.getByRole('button', { name: 'Done: Measure the alcove' }).click();
    await expect(page.getByText('What’s the next small step?')).toBeVisible();
    await page.getByRole('button', { name: 'More: build shelves' }).click();
    await page.getByRole('button', { name: 'It’s finished: build shelves' }).click();
    await expect(page.getByRole('region', { name: 'Finished' })).toContainText('build shelves');
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByRole('region', { name: 'Active' })).toContainText('build shelves');
    await stopMeasuring(page);
  });
}

test('suggests pausing something after a fourth project, without refusing it', async ({
  page,
  request,
}) => {
  await signInAsNewPerson(page, request);
  await page.getByRole('link', { name: 'Projects', exact: true }).click();
  for (const title of ['One', 'Two', 'Three', 'Four']) {
    await page.getByRole('button', { name: 'New project' }).click();
    await page.getByLabel('Title').fill(title);
    await page.getByRole('button', { name: 'Save project' }).click();
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  }
  await expect(page.getByText('You have 4 active projects.')).toBeVisible();
  await expectAccessible(page);
});
