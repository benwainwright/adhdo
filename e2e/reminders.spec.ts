import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

async function useFakePushService(page: Page) {
  await page.addInitScript(() => {
    const createSubscription = () => {
      const endpoint = `https://fcm.googleapis.com/${crypto.randomUUID()}`;
      return {
        endpoint,
        toJSON: () => ({ endpoint, keys: { p256dh: 'key', auth: 'auth' } }),
        unsubscribe: () => {
          browser.subscription = null;
          return Promise.resolve(true);
        },
      };
    };
    const browser: { subscription: ReturnType<typeof createSubscription> | null } = {
      subscription: null,
    };
    const pushManager = {
      getSubscription: () => Promise.resolve(browser.subscription),
      subscribe: () => {
        browser.subscription = createSubscription();
        return Promise.resolve(browser.subscription);
      },
    };
    const registration = { pushManager };
    const serviceWorker = {
      ready: Promise.resolve(registration),
      register: () => Promise.resolve(registration),
      getRegistration: () => Promise.resolve(registration),
      addEventListener: () => undefined,
    };
    Object.defineProperty(navigator, 'serviceWorker', { value: serviceWorker });
    Object.defineProperty(globalThis, 'Notification', {
      value: { permission: 'default', requestPermission: () => Promise.resolve('granted') },
    });
  });
}

for (const width of [390, 1280]) {
  test(`turns reminders on and off for a device at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await useFakePushService(page);
    await signInAsNewPerson(page, request);
    await visit(page, 'Settings');
    await page.getByRole('button', { name: 'Turn on reminders' }).click();
    await expect(page.getByText('Reminders are on for this device.')).toBeVisible();
    await page.getByRole('button', { name: 'Send a test' }).click();
    await expect(page.getByText('Sent. It should appear in a moment.')).toBeVisible();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Turn off reminders' }).click();
    await expect(page.getByText('Reminders are off for this device.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Turn on reminders' })).toBeVisible();
  });

  test(`keeps to someone’s own times, and gives them a break, at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Settings');
    await page.getByLabel('Look at the week ahead on').selectOption('Saturday');
    await page.getByLabel('Week ahead time').selectOption('10:30');
    await page.getByLabel('Quiet from').fill('');
    await page.getByRole('button', { name: 'Save preferences' }).click();
    await expect(page.getByText('Choose when quiet hours start and end.')).toBeVisible();
    await expectAccessible(page);
    await page.getByLabel('Quiet from').fill('20:00');
    await page.getByRole('button', { name: 'Save preferences' }).click();
    await expect(page.getByText('Saved.')).toBeVisible();
    await page.getByRole('button', { name: 'Take a week off' }).click();
    await expect(page.getByText(/^No check-ins until/)).toBeVisible();
    await page.reload();
    await expect(page.getByLabel('Look at the week ahead on')).toHaveValue('saturday');
    await expect(page.getByLabel('Week ahead time')).toHaveValue('10:30');
    await expect(page.getByLabel('Quiet from')).toHaveValue('20:00');
    await page.getByRole('button', { name: 'End the break' }).click();
    await expect(page.getByText('Reminders can come through again.')).toBeVisible();
  });

  test(`opens on what a reminder suggested at ${String(width)}px`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    const dentist = { id: crypto.randomUUID(), title: 'Book the dentist', estimateMinutes: 10 };
    const plants = { id: crypto.randomUUID(), title: 'Water the plants', estimateMinutes: 10 };
    for (const data of [dentist, plants]) {
      const saved = await page.request.post('/api/tasks', { data });
      expect(saved.ok()).toBe(true);
    }
    await page.goto(`/?suggest=${dentist.id}`);
    const reminded = page.getByRole('region', { name: 'From your reminder' });
    await expect(reminded).toContainText('Book the dentist');
    await expect(page.getByRole('region', { name: 'Your energy' })).toBeVisible();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Low', exact: true }).click();
    const menu = page.getByRole('region', { name: 'What might fit' });
    await expect(menu).toContainText('Water the plants');
    await expect(menu).not.toContainText('Book the dentist');
    await page.getByRole('button', { name: 'Done: Book the dentist' }).click();
    await expect(page.getByText('Done. Nice one.')).toBeVisible();
    await expect(reminded).toBeHidden();

    await page.goto(`/?suggest=${plants.id}`);
    await expect(reminded).toContainText('Water the plants');
    await page.getByRole('button', { name: 'Show another: Water the plants' }).click();
    await expect(reminded).toBeHidden();
    await expect(page.getByText('Water the plants')).toBeHidden();
  });

  test(`suggests nothing on a day kept for rest at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await visit(page, 'Settings');
    const days = page.getByRole('region', { name: 'Days to keep for rest' });
    await expect(days.getByRole('checkbox')).toHaveCount(7);
    const everyDay = await days.getByRole('checkbox').all();
    for (const day of everyDay) {
      await day.check();
    }
    await page.getByRole('button', { name: 'Save preferences' }).click();
    await expect(page.getByText('Saved.')).toBeVisible();
    await expectAccessible(page);
    await visit(page, 'Home');
    await expect(page.getByText('You’ve kept today for rest. Nothing needs doing.')).toBeVisible();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'I’d like to do something' }).click();
    await expect(page.getByRole('button', { name: 'Medium', exact: true })).toBeVisible();
  });
}
