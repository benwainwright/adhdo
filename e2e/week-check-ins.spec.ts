import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

const TITLES = ['Post the letter', 'Ring the bank', 'Sort the shed'];

function findMonday() {
  const day = new Date();
  day.setUTCHours(12, 0, 0, 0);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day;
}

async function moveTo(page: Page, daysAfterMonday: number) {
  const day = findMonday();
  day.setUTCDate(day.getUTCDate() + daysAfterMonday);
  await page.clock.setFixedTime(day);
  await page.reload();
}

for (const width of [390, 1280]) {
  test(`talks a week through from start to finish at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await moveTo(page, 0);
    await visit(page, 'Tasks');
    for (const title of TITLES) {
      await page.getByRole('button', { name: 'New task' }).click();
      await page.getByLabel('Title').fill(title);
      await page.getByRole('button', { name: 'Save task' }).click();
      await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
    }
    await visit(page, 'Week');
    await page.getByRole('button', { name: 'Save this plan' }).click();
    const week = page.getByRole('region', { name: 'Your week' });
    await expect(week.getByRole('listitem')).toHaveCount(3);

    await moveTo(page, 2);
    const progress = page.getByRole('region', { name: 'How’s the week going?' });
    await expect(progress).toContainText('Nothing’s moved yet, and that’s all right.');
    await expectAccessible(page);
    await progress.getByRole('button', { name: 'Make it smaller' }).click();
    await expect(week.getByRole('listitem')).toHaveCount(1);
    await expect(progress).toBeHidden();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(week.getByRole('listitem')).toHaveCount(3);
    await progress.getByRole('button', { name: 'Going fine' }).click();
    await expect(progress).toBeHidden();
    await visit(page, 'Tasks');
    await page.getByRole('button', { name: 'Done: Post the letter' }).click();
    await expect(page.getByText('Done. Nice one.')).toBeVisible();

    await moveTo(page, 4);
    await visit(page, 'Week');
    const wrapUp = page.getByRole('region', { name: 'How did the week go?' });
    await expect(wrapUp).toContainText('You moved these along: Post the letter.');
    await wrapUp.getByLabel('Sort the shed').check();
    await expectAccessible(page);
    await wrapUp.getByRole('button', { name: 'That’s the week' }).click();
    await expect(wrapUp).toBeHidden();
    await expect(page.getByText(/^That’s the week\. We’ll start from those/)).toBeVisible();

    await moveTo(page, 7);
    await expect(page.getByText('Kept close to what fitted into last week.')).toBeVisible();
    const carried = page.getByRole('listitem').filter({ hasText: 'You wanted to carry this on' });
    await expect(carried).toContainText('Sort the shed');
    await expectAccessible(page);
    await stopMeasuring(page);
  });
}
