import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

const DAY = 86_400_000;
const SATURDAY = 6;
const NOON = 'T12:00:00.000Z';

const readDate = (instant: Date) => instant.toISOString().slice(0, 'yyyy-mm-dd'.length);

function findNextSaturday() {
  const today = new Date(`${readDate(new Date())}${NOON}`);
  return new Date(today.getTime() + (SATURDAY - today.getUTCDay()) * DAY);
}

const startTask = async (page: Page, title: string) => {
  await page.getByRole('button', { name: 'New task' }).click();
  await page.getByLabel('Title').fill(title);
  await page.getByRole('link', { name: 'Advanced' }).click();
};

const saveTask = async (page: Page, title: string) => {
  await page.getByRole('button', { name: 'Save task' }).click();
  await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
};

for (const width of [390, 1280]) {
  test(`keeps tasks to the days that suit them at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    const saturday = findNextSaturday();
    const monday = new Date(saturday.getTime() + 2 * DAY);
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Tasks');

    await startTask(page, 'Ring the bank');
    await page.getByLabel('Suggest it on').selectOption('Weekdays only');
    await saveTask(page, 'Ring the bank');
    await startTask(page, 'Mow the lawn');
    await page.getByLabel('Suggest it on').selectOption('Days I choose');
    await page.getByRole('checkbox', { name: 'Saturday' }).check();
    await expectAccessible(page);
    await saveTask(page, 'Mow the lawn');
    await startTask(page, 'Renew insurance');
    await page.getByLabel('Not before').fill(readDate(monday));
    await saveTask(page, 'Renew insurance');

    await page.clock.setFixedTime(saturday);
    await page.reload();
    const resting = page.getByRole('region', { name: 'Resting' });
    await expect(resting).toContainText('Ring the bank');
    await expect(resting).toContainText('weekdays only');
    await expect(resting).toContainText('Renew insurance');
    await expect(resting).toContainText('not before Mon');
    await expect(page.getByRole('region', { name: 'Ready when you are' })).toContainText(
      'Mow the lawn',
    );

    await page.clock.setFixedTime(monday);
    await page.reload();
    await visit(page, 'Home');
    await page.getByRole('button', { name: 'High', exact: true }).click();
    const suggestions = page.getByRole('region', { name: 'What might fit' }).getByRole('listitem');
    await expect(suggestions).toHaveText([/Renew insurance/, /Ring the bank/]);
    await expect(suggestions.first()).toContainText('You were leaving this until about now');
    await stopMeasuring(page);
  });
}
