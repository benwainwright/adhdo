import { expect, test } from '@playwright/test';
import { captureThought } from './capture-thought.ts';
import { openMenu } from './choose-from-menu.ts';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

for (const width of [390, 1280]) {
  test(`plans a week, changes it, and lets it go at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await captureThought(page, 'book dentist');
    await visit(page, 'Tasks');
    for (const title of ['Post the letter', 'Ring the bank', 'Water the plants']) {
      await page.getByRole('button', { name: 'New task' }).click();
      await page.getByLabel('Title').fill(title);
      await page.getByRole('button', { name: 'Save task' }).click();
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    }
    await page.getByRole('button', { name: 'Done: Water the plants' }).click();
    await expect(page.getByText('Done. Nice one.')).toBeVisible();

    await visit(page, 'Week');
    const review = page.getByRole('region', { name: 'What moved in the last week' });
    await expect(review).toContainText('Water the plants');
    await expect(page.getByText('One thing is waiting to be sorted.')).toBeVisible();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Leave out: Post the letter' }).click();
    await page.getByRole('button', { name: 'Save this plan' }).click();
    const week = page.getByRole('region', { name: 'Your week' });
    await expect(week).toContainText('Ring the bank');
    await expect(week).not.toContainText('Post the letter');
    const actions = await openMenu(page, 'Ring the bank');
    await expect(actions.getByRole('menuitem', { name: 'Delete' })).toBeVisible();
    await expectAccessible(page);
    await actions.getByRole('menuitem', { name: 'Edit' }).click();
    await page.getByLabel('Title').fill('Call the bank');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(week).toContainText('Call the bank');
    await expectAccessible(page);

    await visit(page, 'Home');
    await page.getByRole('button', { name: 'Medium', exact: true }).click();
    const menu = page.getByRole('region', { name: 'What might fit' });
    await expect(menu.getByRole('listitem').first()).toContainText('You chose this for this week');

    await visit(page, 'Week');
    await page.getByRole('button', { name: 'Change the plan' }).click();
    const feeling = page.getByLabel('How would you like this week to feel?');
    await feeling.selectOption('recovery');
    await page.getByRole('button', { name: 'Leave out: Post the letter' }).click();
    await page.getByRole('button', { name: 'Leave out: Call the bank' }).click();
    await page.getByRole('button', { name: 'Save this plan' }).click();
    await expect(page.getByText('Nothing planned, on purpose.')).toBeVisible();
    await page.reload();
    await expect(page.getByText('Nothing planned, on purpose.')).toBeVisible();
    await stopMeasuring(page);
  });
}
