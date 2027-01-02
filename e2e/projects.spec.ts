import { expect, test } from '@playwright/test';
import { captureThought } from './capture-thought.ts';
import { chooseFromMenu, openMenu } from './choose-from-menu.ts';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

for (const width of [390, 1280]) {
  test(`moves a project along one step at a time at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await captureThought(page, 'build shelves');
    await page.getByRole('link', { name: 'Inbox', exact: true }).click();
    await chooseFromMenu(page, 'build shelves', 'Make it a project');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Save project' }).click();
    await expect(page.getByText('Now a project.')).toBeVisible();

    await visit(page, 'Projects');
    await chooseFromMenu(page, 'build shelves', 'Edit');
    await page.getByRole('link', { name: 'Advanced' }).click();
    await expect(page.getByRole('heading', { name: 'Edit project', level: 1 })).toBeVisible();
    await expectAccessible(page);
    await page.getByLabel(/^What it will look like/).fill('Books off the floor');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(page.getByText('Books off the floor')).toBeVisible();
    await expect(page.getByText('What’s the next small step?')).toBeVisible();
    await page.getByRole('button', { name: 'Add a step: build shelves' }).click();
    await page.getByLabel('Title').fill('Measure the alcove');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Save step' }).click();
    await expect(page.getByRole('button', { name: 'Done: Measure the alcove' })).toBeVisible();
    await expect(page.getByText('What’s the next small step?')).toBeHidden();

    await page.getByRole('button', { name: 'Add a step: build shelves' }).click();
    await page.getByLabel('Title').fill('Buy the wrong brackets');
    await page.getByRole('button', { name: 'Save step' }).click();
    const steps = page.getByRole('list', { name: 'Steps for build shelves' });
    await expect(steps).toContainText('Buy the wrong brackets');
    const actions = await openMenu(page, 'Buy the wrong brackets');
    await expectAccessible(page);
    await actions.getByRole('menuitem', { name: 'Delete' }).click();
    await expect(page.getByText(/^Deleted\./)).toBeVisible();
    await expect(steps).not.toContainText('Buy the wrong brackets');
    await expect(steps).toContainText('Measure the alcove');

    await chooseFromMenu(page, 'build shelves', 'Pause');
    await expect(page.getByRole('region', { name: 'Paused' })).toContainText('build shelves');
    await expectAccessible(page);
    await page.getByRole('link', { name: 'Tasks', exact: true }).click();
    const paused = page.getByRole('region', { name: 'In a paused project' });
    await expect(paused).toContainText('Part of build shelves');

    await visit(page, 'Projects');
    await page.getByRole('button', { name: 'Resume: build shelves' }).click();
    await expect(page.getByRole('region', { name: 'Active' })).toContainText('build shelves');
    await page.getByRole('button', { name: 'Done: Measure the alcove' }).click();
    await expect(page.getByText('What’s the next small step?')).toBeVisible();
    await chooseFromMenu(page, 'build shelves', 'Mark as finished');
    await expect(page.getByRole('region', { name: 'Finished' })).toContainText('build shelves');
    await page.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByRole('region', { name: 'Active' })).toContainText('build shelves');
    await chooseFromMenu(page, 'build shelves', 'Delete');
    await expect(page.getByRole('region', { name: 'Deleted' })).toContainText('build shelves');
    await page.getByRole('button', { name: 'Bring back: build shelves' }).click();
    await expect(page.getByRole('region', { name: 'Active' })).toContainText('build shelves');
    await stopMeasuring(page);
  });
}

test('suggests pausing something after a fourth project, without refusing it', async ({
  page,
  request,
}) => {
  await signInAsNewPerson(page, request);
  await visit(page, 'Projects');
  for (const title of ['One', 'Two', 'Three', 'Four']) {
    await page.getByRole('button', { name: 'New project' }).click();
    await page.getByLabel('Title').fill(title);
    await page.getByRole('button', { name: 'Save project' }).click();
    await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
  }
  await expect(page.getByText('You have 4 active projects.')).toBeVisible();
  await expectAccessible(page);
});
