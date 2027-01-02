import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

const DAY = 86_400_000;

interface Example {
  readonly title: string;
  readonly energy?: string;
  readonly importance?: string;
  readonly deadline?: string;
  readonly minutes?: string;
}

const addTask = async (page: Page, { title, ...details }: Example) => {
  const { energy = 'unknown', importance = 'normal', deadline = '', minutes = '' } = details;
  await page.getByRole('button', { name: 'New task' }).click();
  await page.getByLabel('Title').fill(title);
  await page.getByText('More details (optional)').click();
  await page.getByLabel('Minutes it might take').fill(minutes);
  await page.getByLabel('Energy it needs').selectOption(energy);
  await page.getByLabel('How much it matters').selectOption(importance);
  await page.getByLabel('Deadline date').fill(deadline);
  await page.getByRole('button', { name: 'Save task' }).click();
  await expect(page.getByRole('heading', { name: title, exact: true })).toBeVisible();
};

test('suggests only as much as fits the time together', async ({ page, request }) => {
  await startMeasuring(page);
  await signInAsNewPerson(page, request);
  await visit(page, 'Tasks');
  await addTask(page, { title: 'Empty the bins', minutes: '10', importance: 'high' });
  await addTask(page, { title: 'Have sofa cleaned', minutes: '15' });
  await addTask(page, { title: 'Refill plant bottles', minutes: '2' });

  await visit(page, 'Home');
  await page.getByRole('button', { name: 'Low', exact: true }).click();
  const suggestions = page.getByRole('region', { name: 'What might fit' }).getByRole('listitem');
  await expect(suggestions).toHaveCount(3);
  await page.getByRole('button', { name: 'Change: your energy' }).click();
  await page.getByLabel('Time you’d like to spend').selectOption('15');
  await expect(suggestions).toHaveText([/Empty the bins/, /Refill plant bottles/]);
  await page.getByRole('button', { name: 'Low', exact: true }).click();
  await expect(page.getByText('Low energy today, with up to 15 min.')).toBeVisible();
  await expect(suggestions).toHaveText([/Empty the bins/, /Refill plant bottles/]);

  await page.getByRole('button', { name: 'Show another: Empty the bins' }).click();
  await expect(suggestions).toHaveText([/Refill plant bottles/]);
  await page.getByRole('button', { name: 'Show another: Refill plant bottles' }).click();
  await expect(suggestions).toHaveText([/Have sofa cleaned/]);
  await stopMeasuring(page);
});

test('suggests nothing new after something is finished until asked', async ({ page, request }) => {
  await startMeasuring(page);
  await signInAsNewPerson(page, request);
  await visit(page, 'Tasks');
  await addTask(page, { title: 'Empty the bins', importance: 'high' });
  await addTask(page, { title: 'Ring the bank', importance: 'high' });
  await addTask(page, { title: 'Post the letter', importance: 'high' });
  await addTask(page, { title: 'Sort the shed', importance: 'low' });
  await addTask(page, { title: 'Wash the car', importance: 'low' });
  await addTask(page, { title: 'Oil the gate', importance: 'low' });

  await visit(page, 'Home');
  await page.getByRole('button', { name: 'Low', exact: true }).click();
  const suggestions = page.getByRole('region', { name: 'What might fit' }).getByRole('listitem');
  await expect(suggestions).toHaveCount(3);
  await page.getByRole('button', { name: 'Done: Empty the bins' }).click();
  await expect(page.getByText('Done. Nice one.')).toBeVisible();
  await expect(suggestions).toHaveCount(2);
  await expect(suggestions.filter({ hasText: 'Sort the shed' })).toHaveCount(0);

  await page.reload();
  await expect(suggestions).toHaveCount(2);
  await expect(suggestions.filter({ hasText: 'Sort the shed' })).toHaveCount(0);

  await page.getByRole('button', { name: 'Change: your energy' }).click();
  await page.getByRole('button', { name: 'Medium', exact: true }).click();
  await expect(page.getByText('Medium energy today.')).toBeVisible();
  await expect(suggestions).toHaveCount(2);

  await page.getByRole('button', { name: 'Suggest more' }).click();
  await expect(suggestions).toHaveCount(4);

  await visit(page, 'Tasks');
  await page.getByRole('button', { name: 'Done: Ring the bank' }).click();
  await expect(page.getByText('Done. Nice one.')).toBeVisible();
  await visit(page, 'Home');
  await expect(suggestions).toHaveCount(3);
  await stopMeasuring(page);
});

for (const width of [390, 1280]) {
  test(`edits and deletes a suggestion at ${String(width)}px`, async ({ page, request }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Tasks');
    await addTask(page, { title: 'Empty the bins' });

    await visit(page, 'Home');
    await page.getByRole('button', { name: 'Medium', exact: true }).click();
    const menu = page.getByRole('region', { name: 'What might fit' });
    await page.getByRole('button', { name: 'More: Empty the bins' }).click();
    await page.getByRole('button', { name: 'Edit: Empty the bins' }).click();
    await expectAccessible(page);
    await page.getByLabel('Title').fill('Empty every bin');
    await page.getByRole('button', { name: 'Save', exact: true }).click();
    await expect(menu).toContainText('Empty every bin');
    await page.getByRole('button', { name: 'More: Empty every bin' }).click();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Delete: Empty every bin' }).click();
    await expect(page.getByText(/^Deleted\./)).toBeVisible();
    await expect(menu).not.toContainText('Empty every bin');
    await stopMeasuring(page);
  });

  test(`suggests a little that fits at ${String(width)}px`, async ({ page, request }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Tasks');
    const deadline = new Date(Date.now() + DAY).toISOString().slice(0, 'yyyy-mm-dd'.length);
    await addTask(page, { title: 'Post the letter', energy: 'low' });
    await addTask(page, { title: 'Ring the bank', energy: 'medium', importance: 'high' });
    await addTask(page, { title: 'Clear the loft', energy: 'high' });
    await addTask(page, { title: 'Pay the fine', deadline });

    await visit(page, 'Home');
    await expect(page.getByRole('region', { name: 'Real deadlines' })).toContainText(
      'Pay the fine',
    );
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Medium', exact: true }).click();
    const menu = page.getByRole('region', { name: 'What might fit' });
    await expect(menu).toContainText('Post the letter');
    await expect(menu).toContainText('Ring the bank');
    await expect(menu).not.toContainText('Clear the loft');
    await expectAccessible(page);

    const later = page.getByRole('button', { name: 'Do later: Post the letter' });
    await expect(later).toBeHidden();
    await page.getByRole('button', { name: 'More: Post the letter' }).click();
    await expect(later).toBeVisible();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'More: Post the letter' }).click();
    await expect(later).toBeHidden();

    await page.getByRole('button', { name: 'Change: your energy' }).click();
    await page.getByRole('button', { name: 'High', exact: true }).click();
    await expect(page.getByText('High energy today.')).toBeVisible();
    await expect(menu.getByRole('listitem')).toHaveText([
      /Ring the bank/,
      /Clear the loft/,
      /Post the letter/,
    ]);

    await page.getByRole('button', { name: 'Something easier' }).click();
    await expect(page.getByText('Medium energy today.')).toBeVisible();
    await expect(menu).not.toContainText('Clear the loft');
    await page.getByRole('button', { name: 'Something easier' }).click();
    await expect(page.getByText('Low energy today.')).toBeVisible();
    await expect(menu).not.toContainText('Ring the bank');
    await page.getByRole('button', { name: 'Done: Post the letter' }).click();
    await expect(page.getByText('That’s all of these done.')).toBeVisible();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Suggest more' }).click();
    await expect(page.getByText('Nothing here fits right now, and that’s fine.')).toBeVisible();

    await page.getByRole('button', { name: 'Break into steps: Ring the bank' }).click();
    await page.getByLabel('Small steps, one on each line').fill('Find the number\nMake the call');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Save steps' }).click();
    await expect(menu).toContainText('Find the number');
    await page.getByRole('button', { name: 'Show another: Find the number' }).click();
    await expect(menu).not.toContainText('Find the number');
    await visit(page, 'Tasks');
    await visit(page, 'Home');
    await expect(menu).toBeVisible();
    await expect(menu).not.toContainText('Find the number');

    await page.getByRole('button', { name: 'Add a first step: Pay the fine' }).click();
    await page.getByLabel('What’s a 10-minute first step?').fill('Find the letter');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Save step' }).click();
    await expect(page.getByText('Next step: Find the letter')).toBeVisible();
    await expect(menu).toContainText('Find the letter');

    await page.getByRole('button', { name: 'Change: your energy' }).click();
    await page.getByRole('button', { name: 'Not today' }).click();
    await expect(page.getByText('You’re resting today. That counts.')).toBeVisible();
    await expect(menu).toBeHidden();
    await expect(page.getByRole('region', { name: 'Real deadlines' })).toBeVisible();
    await expectAccessible(page);
    await stopMeasuring(page);
  });
}
