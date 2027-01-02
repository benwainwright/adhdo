import { expect, test } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

const TITLE = 'Sort the garage';

for (const width of [390, 1280]) {
  test(`explains a priority score at ${String(width)}px`, async ({ page, request }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Tasks');
    await page.getByRole('button', { name: 'New task' }).click();
    await page.getByLabel('Title').fill(TITLE);
    await page.getByText('More details (optional)').click();
    await page.getByLabel('How much it matters').selectOption('Matters a lot');
    await page.getByRole('button', { name: 'Save task' }).click();

    const openScore = async () => {
      await page.getByRole('button', { name: `More: ${TITLE}` }).click();
      await page.getByRole('button', { name: `Priority score: ${TITLE}` }).click();
    };
    const score = page.getByRole('region', { name: `Priority score for ${TITLE}` });

    await openScore();
    await expect(score).toContainText('It matters a lot+2');
    await expect(score).toContainText('Priority score2');
    await expect(score).not.toContainText('It isn’t being suggested');
    await expectAccessible(page);

    await visit(page, 'Home');
    await page.getByRole('button', { name: 'Medium', exact: true }).click();
    await openScore();
    await expect(score).toContainText('Priority score2');
    await expectAccessible(page);

    await visit(page, 'Tasks');
    await page.getByRole('button', { name: `More: ${TITLE}` }).click();
    await page.getByRole('button', { name: `Waiting on someone: ${TITLE}` }).click();
    await expect(page.getByText('Marked as waiting on someone.')).toBeVisible();
    await openScore();
    await expect(score).toContainText('as it’s waiting on someone');
    await stopMeasuring(page);
  });
}
