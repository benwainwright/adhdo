import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

const DAY = 86_400_000;
const LONG_TIME = 60;

const addTask = async (page: Page, title: string) => {
  await page.getByRole('button', { name: 'New task' }).click();
  await page.getByLabel('Title').fill(title);
  await page.getByRole('button', { name: 'Save task' }).click();
  await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
};

const putOff = async (page: Page, title: string) => {
  for (const choice of ['Tomorrow', 'In a week', 'Tomorrow']) {
    await page.getByRole('button', { name: `More: ${title}` }).click();
    await page.getByRole('button', { name: `Do later: ${title}` }).click();
    await page.getByRole('button', { name: choice }).click();
    await expect(page.getByText(/^No problem\./)).toBeVisible();
  }
  await page.clock.setFixedTime(Date.now() + 2 * DAY);
  await page.reload();
};

for (const width of [390, 1280]) {
  test(`brings back what was set aside when planning at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Tasks');
    await addTask(page, 'Hear from the builder');
    await page.getByRole('button', { name: 'More: Hear from the builder' }).click();
    await page.getByRole('button', { name: 'Waiting on someone: Hear from the builder' }).click();
    await expect(page.getByText('Marked as waiting on someone.')).toBeVisible();
    await visit(page, 'Projects');
    await page.getByRole('button', { name: 'New project' }).click();
    await page.getByLabel('Title').fill('Learn Spanish');
    await page.getByRole('button', { name: 'Save project' }).click();
    await page.getByRole('button', { name: 'More: Learn Spanish' }).click();
    await page.getByRole('button', { name: 'Pause: Learn Spanish' }).click();
    await expect(page.getByRole('region', { name: 'Paused' })).toContainText('Learn Spanish');

    await page.clock.setFixedTime(Date.now() + LONG_TIME * DAY);
    await page.reload();
    await visit(page, 'Week');
    const look = page.getByRole('region', { name: 'Worth a second look' });
    await expect(look).toContainText('Is there any news?');
    await expect(look).toContainText('Is it time to pick it up again?');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Still waiting: Hear from the builder' }).click();
    await expect(page.getByText(/^No rush\./)).toBeVisible();
    await page.getByRole('button', { name: 'Resume: Learn Spanish' }).click();
    await expect(page.getByText('Back with your active projects.')).toBeVisible();
    await stopMeasuring(page);
  });

  test(`welcomes someone back without a backlog at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Tasks');
    await addTask(page, 'Clear the loft');
    await addTask(page, 'Learn the ukulele');
    await visit(page, 'Home');
    await expect(page.getByRole('region', { name: 'Your energy' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Welcome back' })).toBeHidden();

    await page.clock.setFixedTime(Date.now() + LONG_TIME * DAY);
    await page.reload();
    const welcome = page.getByRole('region', { name: 'Welcome back' });
    await expect(welcome).toContainText('There’s nothing to catch up on.');
    const rest = await page.getByRole('button', { name: 'Not today' }).boundingBox();
    const corner = await page.getByRole('button', { name: 'Add a thought' }).boundingBox();
    const below = await welcome.boundingBox();
    expect(rest).not.toBeNull();
    expect((rest?.y ?? 0) + (rest?.height ?? 0)).toBeLessThan(corner?.y ?? 0);
    expect(rest?.y).toBeLessThan(below?.y ?? 0);
    await expectAccessible(page);
    await page.getByRole('link', { name: 'plan a small week' }).click();
    await expect(page.getByLabel('How would you like this week to feel?')).toHaveValue('recovery');

    const look = page.getByRole('region', { name: 'Worth a second look' });
    await expect(look).toContainText('Does it still matter?');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Delete: Learn the ukulele' }).click();
    await expect(page.getByText(/^Deleted\./)).toBeVisible();
    await page.getByRole('button', { name: 'Close', exact: true }).click();
    await expect(look).not.toContainText('Learn the ukulele');
    const week = page.getByRole('region', { name: 'Your week' });
    await expect(week.getByRole('listitem')).toHaveText([/Clear the loft/]);
    await page.getByRole('button', { name: 'Break into steps: Clear the loft' }).click();
    await page.getByLabel('Small steps, one on each line').fill('Fill one bag');
    await page.getByRole('button', { name: 'Save steps' }).click();
    await expect(page.getByText(/^Broken down\./)).toBeVisible();
    await expect(look.getByText('Clear the loft')).toBeHidden();

    await visit(page, 'Home');
    await page.getByRole('button', { name: 'Just carry on' }).click();
    await expect(welcome).toBeHidden();
    await stopMeasuring(page);
  });

  test(`asks whether something put off still matters at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Tasks');
    await addTask(page, 'Ring the bank');
    await putOff(page, 'Ring the bank');
    await visit(page, 'Home');
    await page.getByRole('button', { name: 'Medium', exact: true }).click();
    const menu = page.getByRole('region', { name: 'What might fit' });
    await expect(menu).not.toContainText('Ring the bank');
    await expect(page.getByRole('region', { name: 'Worth a second look' })).toContainText(
      'This keeps getting put off, and that’s fine.',
    );
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Keep it: Ring the bank' }).click();
    await expect(menu).toContainText('Ring the bank');
    await stopMeasuring(page);
  });

  test(`helps start what keeps being put off at ${String(width)}px`, async ({ page, request }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Tasks');
    await addTask(page, 'Sort the pension');
    await putOff(page, 'Sort the pension');
    await visit(page, 'Home');
    await page.getByRole('button', { name: 'Low', exact: true }).click();
    const look = page.getByRole('region', { name: 'Worth a second look' });
    await expect(look).toContainText('What’s getting in the way?');
    await page.getByRole('button', { name: 'Not sure how to start: Sort the pension' }).click();
    await page.getByLabel('What’s a 10-minute first step?').fill('Find the letter');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Save step' }).click();
    await expect(page.getByText(/^That’s a start\./)).toBeVisible();
    await expect(look).toBeHidden();
    await expect(page.getByRole('region', { name: 'What might fit' })).toContainText(
      'Find the letter',
    );
    await stopMeasuring(page);
  });
}
