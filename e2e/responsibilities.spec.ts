import { expect, test } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

for (const width of [390, 1280]) {
  test(`looks after something that comes round again at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Responsibilities');
    await page.getByRole('button', { name: 'New responsibility' }).click();
    await page.getByLabel('Title').fill('Clean the bathroom');
    await page.getByLabel('Roughly how many days between times').fill('7');
    await page.getByLabel('When you last did it (optional)').fill('2020-01-01');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Save responsibility' }).click();

    const worthDoing = page.getByRole('region', { name: 'Worth doing' });
    await expect(worthDoing).toContainText('Last done Wed 1 Jan');
    await expect(worthDoing.getByRole('heading', { name: 'Clean the bathroom' })).toHaveCount(1);
    await expect(worthDoing.getByText(/\b(?:overdue|late|missed)\b/iu)).toBeHidden();

    await page.getByRole('button', { name: 'Done: Clean the bathroom' }).click();
    const later = page.getByRole('region', { name: 'Not yet' });
    await expect(later).toContainText('Next around');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(worthDoing).toContainText('Last done Wed 1 Jan');

    await page.getByRole('button', { name: 'Skip this time: Clean the bathroom' }).click();
    await expect(page.getByText(/^No problem\. It’ll be back on/)).toBeVisible();
    await expect(later).toContainText('Next around');
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(worthDoing).toContainText('Clean the bathroom');

    await page.getByRole('button', { name: 'Do later: Clean the bathroom' }).click();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'In a week' }).click();
    await expect(later).toContainText('Next around');

    await page.getByRole('button', { name: 'More: Clean the bathroom' }).click();
    await page.getByRole('button', { name: 'Pause: Clean the bathroom' }).click();
    const paused = page.getByRole('region', { name: 'Paused' });
    await expect(paused).toContainText('Clean the bathroom');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Resume: Clean the bathroom' }).click();
    await expect(worthDoing).toContainText('Clean the bathroom');
    await stopMeasuring(page);
  });
}
