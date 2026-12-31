import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

const TITLE = 'Sort the garage';
const DAY = 86_400_000;

const openDefer = async (page: Page) => {
  await page.getByRole('button', { name: `More: ${TITLE}` }).click();
  await page.getByRole('button', { name: `Do later: ${TITLE}` }).click();
};

for (const width of [390, 1280]) {
  test(`learns why something was put off at ${String(width)}px`, async ({ page, request }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Tasks');
    await page.getByRole('button', { name: 'New task' }).click();
    await page.getByLabel('Title').fill(TITLE);
    await page.getByRole('button', { name: 'Save task' }).click();
    const reason = page.getByLabel('What’s getting in the way? (optional)');

    await openDefer(page);
    await expect(page.getByRole('button', { name: 'Tomorrow' })).toBeVisible();
    await expect(reason).toBeHidden();
    await page.getByRole('button', { name: 'Tomorrow' }).click();
    await expect(page.getByText(/^No problem\./)).toBeVisible();

    await openDefer(page);
    await reason.selectOption('It takes too much energy');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Tomorrow' }).click();
    await expect(page.getByText(/^No problem\./)).toBeVisible();

    await page.clock.setFixedTime(Date.now() + 2 * DAY);
    await page.reload();
    await visit(page, 'Home');
    await page.getByRole('button', { name: 'Low', exact: true }).click();
    const menu = page.getByRole('region', { name: 'What might fit' });
    await expect(menu).toContainText('Nothing here fits right now');
    await page.getByRole('button', { name: 'Change: your energy' }).click();
    await page.getByRole('button', { name: 'High', exact: true }).click();
    await expect(menu).toContainText(TITLE);
    await expect(menu).toContainText('This takes it out of you');
    await stopMeasuring(page);
  });
}
