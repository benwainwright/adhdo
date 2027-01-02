import { expect, test, type Locator, type Page } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { signInAsNewPerson } from './new-person.ts';

const MOST_STOPS = 40;

async function moveTo(page: Page, control: Locator) {
  await expect(control).toBeVisible();
  for (let stop = 0; stop < MOST_STOPS; stop += 1) {
    await page.keyboard.press('Tab');
    if (await control.evaluate((element) => element === document.activeElement)) {
      return;
    }
  }
  await expect(control).toBeFocused();
}

async function pressWithKeyboard(page: Page, control: Locator) {
  await moveTo(page, control);
  await page.keyboard.press('Enter');
}

const findButton = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

const findPlace = (page: Page, name: string) =>
  page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true });

for (const width of [390, 1280]) {
  test(`sorts a thought with only the keyboard at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await pressWithKeyboard(page, findButton(page, 'Add a thought'));
    await expect(page.getByLabel('What’s on your mind?')).toBeFocused();
    await page.keyboard.type('book dentist');
    await page.keyboard.press('Enter');
    await expect(page.getByText('Saved to your inbox.')).toBeVisible();
    await expect(findButton(page, 'Add a thought')).toBeFocused();

    await pressWithKeyboard(page, findPlace(page, 'Inbox'));
    await pressWithKeyboard(page, findButton(page, 'Delete: book dentist'));
    await pressWithKeyboard(page, findButton(page, 'Undo'));
    await pressWithKeyboard(page, findButton(page, 'Medium: book dentist'));
    await expect(page.getByText('Now a task.')).toBeVisible();
    await expectAccessible(page);
    await pressWithKeyboard(page, findPlace(page, 'Tasks'));
    await expect(page.getByRole('heading', { name: 'book dentist' })).toBeVisible();

    await page.mouse.move(0, 0);
    const more = findButton(page, 'More: book dentist');
    await moveTo(page, more);
    await expect(more).toHaveCSS('opacity', '1');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(more).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(page.getByRole('menuitem', { name: 'Do later' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(findButton(page, 'Tomorrow')).toBeVisible();
  });

  test(`goes straight to the title and keeps Save in reach at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 600 });
    await signInAsNewPerson(page, request);
    await pressWithKeyboard(page, findPlace(page, 'Tasks'));
    await expect(page).toHaveTitle('Tasks · ADHDo');
    await pressWithKeyboard(page, findButton(page, 'New task'));
    await expect(page.getByLabel('Title')).toBeFocused();
    await page.keyboard.type('Ring the bank');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Ring the bank' })).toBeVisible();

    await pressWithKeyboard(page, findButton(page, 'More: Ring the bank'));
    await expect(page.getByRole('menuitem', { name: 'Edit' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByLabel('Title')).toBeFocused();
    await pressWithKeyboard(page, page.getByRole('link', { name: 'Advanced' }));
    await expect(page).toHaveTitle('Edit task · ADHDo');
    await expect(findButton(page, 'Save')).toBeInViewport({ ratio: 1 });
    await expectAccessible(page);
  });
}

test.describe('on a touch screen', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });

  test('sorts a thought and starts a project by tapping', async ({ page, request }) => {
    await signInAsNewPerson(page, request);
    await findButton(page, 'Add a thought').tap();
    await page.getByLabel('What’s on your mind?').fill('book dentist');
    await findButton(page, 'Add to inbox').tap();
    await expect(page.getByText('Saved to your inbox.')).toBeVisible();

    await findPlace(page, 'Inbox').tap();
    await findButton(page, 'Delete: book dentist').tap();
    await findButton(page, 'Undo').tap();
    await findButton(page, 'Medium: book dentist').tap();
    await expect(page.getByText('Now a task.')).toBeVisible();
    await expectAccessible(page);

    await findButton(page, 'More').tap();
    await findPlace(page, 'Projects').tap();
    await findButton(page, 'New project').tap();
    await page.getByLabel('Title').fill('Build shelves');
    await findButton(page, 'Save project').tap();
    await expect(page.getByRole('heading', { name: 'Build shelves' })).toBeVisible();
    await findButton(page, 'More: Build shelves').tap();
    const pause = page.getByRole('menuitem', { name: 'Pause' });
    await expect(pause).toBeVisible();
    await expectAccessible(page);
    await pause.tap();
    await expect(page.getByRole('region', { name: 'Paused' })).toContainText('Build shelves');
  });
});
