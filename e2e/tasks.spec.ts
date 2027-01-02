import { expect, test } from '@playwright/test';
import { chooseFromMenu, openMenu } from './choose-from-menu.ts';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

for (const width of [390, 1280]) {
  test(`looks after tasks without pressure at ${String(width)}px`, async ({ page, request }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await page.getByRole('link', { name: 'Tasks', exact: true }).click();
    await page.getByRole('button', { name: 'New task' }).click();
    await page.getByLabel('Title').fill('File tax return');
    await expectAccessible(page);
    await page.getByRole('link', { name: 'Advanced' }).click();
    await expect(page.getByRole('heading', { name: 'New task', level: 1 })).toBeVisible();
    await expect(page.getByLabel('Title')).toHaveValue('File tax return');
    await page.getByLabel('Deadline date').fill('2020-01-31');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Save task' }).click();
    await expect(page.getByText('Deadline was Fri 31 Jan')).toBeVisible();

    await page.getByRole('button', { name: 'New task' }).click();
    await page.getByLabel('Title').fill('Renew passport');
    await page.getByRole('link', { name: 'Advanced' }).click();
    await page.getByLabel('Until').fill('2020-01-31');
    await page.getByRole('button', { name: 'Save task' }).click();
    const passport = page.getByRole('listitem').filter({ hasText: 'Renew passport' });
    await expect(passport).toBeVisible();
    await expect(passport.getByText(/deadline|overdue|hoping/iu)).toBeHidden();

    await expect(page.getByRole('button', { name: 'More: Renew passport' })).toHaveCSS(
      'opacity',
      '0',
    );
    await chooseFromMenu(page, 'Renew passport', 'Edit');
    await page.getByRole('link', { name: 'Advanced' }).click();
    await expect(page.getByRole('heading', { name: 'Edit task', level: 1 })).toBeVisible();
    await expect(page.getByLabel('Until')).toHaveValue('2020-01-31');
    await page.getByLabel('Minutes it might take').fill('20');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Saved.', { exact: true })).toBeVisible();
    await expect(passport).toContainText('20 min');

    const actions = await openMenu(page, 'Renew passport');
    await expectAccessible(page);
    await actions.getByRole('menuitem', { name: 'Do later' }).click();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Cancel' }).click();
    await expect(page.getByRole('button', { name: 'In a week' })).toBeHidden();
    await chooseFromMenu(page, 'Renew passport', 'Do later');
    await page.getByRole('button', { name: 'In a week' }).click();
    await expect(page.getByRole('region', { name: 'Resting' })).toContainText('Renew passport');

    await page.getByRole('button', { name: 'Done: File tax return' }).click();
    await expect(page.getByText('Done. Nice one.')).toBeVisible();
    await page.getByRole('button', { name: 'Undo' }).click();
    const done = page.getByRole('button', { name: 'Done: File tax return' });
    await expect(page.getByText('Back in your tasks.')).toBeVisible();
    await done.click();
    await expect(page.getByText('Done. Nice one.')).toBeVisible();
    await visit(page, 'Settings');
    await visit(page, 'Tasks');
    await page.getByRole('link', { name: 'Finished tasks' }).click();
    await expect(page.getByRole('button', { name: 'Bring back: File tax return' })).toBeVisible();
    await expectAccessible(page);
    await stopMeasuring(page);
  });
}
