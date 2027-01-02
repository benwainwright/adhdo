import { expect, test, type Page } from '@playwright/test';
import { chooseFromMenu } from './choose-from-menu.ts';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

const DAY = 86_400_000;

const readTomorrow = () => new Date(Date.now() + DAY).toISOString().slice(0, 'yyyy-mm-dd'.length);

const addTask = async (page: Page, title: string) => {
  await page.getByRole('button', { name: 'New task' }).click();
  await page.getByLabel('Title').fill(title);
  await page.getByRole('button', { name: 'Save task' }).click();
  await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
};

for (const width of [390, 1280]) {
  test(`keeps a task back until another is done at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Tasks');
    await addTask(page, 'Buy paint');
    await addTask(page, 'Ring the bank');
    await addTask(page, 'Paint the fence');

    await chooseFromMenu(page, 'Paint the fence', 'Edit');
    await page.getByRole('link', { name: 'Advanced' }).click();
    await page.getByLabel('Deadline date').fill(readTomorrow());
    await page.getByLabel('Only after').selectOption('Buy paint');
    await expect(page.getByLabel('And after (2)')).toBeVisible();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Save', exact: true }).click();

    const fence = page.getByRole('heading', { name: 'Paint the fence', exact: true });
    const later = page.getByRole('region', { name: 'After something else' });
    await expect(later).toBeVisible();
    await expect(fence).toBeHidden();
    await later.getByRole('button', { name: 'Show 1: After something else' }).click();
    await expect(later).toContainText('After “Buy paint”');
    await expectAccessible(page);

    await visit(page, 'Home');
    await expect(page.getByText(/Needed for “Paint the fence”/).first()).toBeVisible();
    await expect(fence).toBeHidden();

    await visit(page, 'Tasks');
    await page.getByRole('button', { name: 'Done: Buy paint' }).click();
    const ready = page.getByRole('region', { name: 'Ready when you are' });
    await expect(ready).toContainText('Paint the fence');
    await expect(later).toBeHidden();
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(later).toBeVisible();
    await expect(ready).not.toContainText('Paint the fence');
    await stopMeasuring(page);
  });
}
