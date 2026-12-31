import { preferences } from '@starter/core';
import { expect, test } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

const ALL_DAY = preferences.parse({
  eveningFrom: '00:00',
  weekendFrom: '00:00',
  freeUntil: '23:59',
});

for (const width of [390, 1280]) {
  test(`fits around a connected calendar at ${String(width)}px`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    const saved = await page.request.put('/api/preferences', { data: ALL_DAY });
    expect(saved.ok()).toBe(true);
    await visit(page, 'Settings');
    await page.getByRole('link', { name: 'Connect Google Calendar' }).click();
    await expect(page.getByText(/^Google Calendar is connected/)).toBeVisible();
    await expectAccessible(page);
    await visit(page, 'Home');
    await expect(page.getByText('Visiting family')).toBeVisible();
    await expect(page.getByRole('button', { name: 'I’d like to do something' })).toBeVisible();
    await expectAccessible(page);
    await visit(page, 'Week');
    const room = page.getByRole('region', { name: 'Room this week' });
    await expect(room.getByText('Visiting family')).toBeVisible();
    await expectAccessible(page);
    await visit(page, 'Settings');
    await page.getByLabel('Evenings to keep free each week').selectOption('None');
    await page.getByRole('button', { name: 'Save preferences' }).click();
    await expect(page.getByText('Saved.')).toBeVisible();
    await visit(page, 'Week');
    await expect(room.getByText('Visiting family')).toBeVisible();
    await expect(room.getByText(/kept free for you/)).toHaveCount(0);
    await visit(page, 'Settings');
    await page.getByRole('button', { name: 'Disconnect your calendar' }).click();
    await expect(page.getByRole('dialog', { name: 'Disconnect your calendar?' })).toBeVisible();
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Disconnect', exact: true }).click();
    await expect(page.getByText(/^Disconnected\./)).toBeVisible();
    await visit(page, 'Home');
    await expect(page.getByRole('button', { name: 'Medium', exact: true })).toBeVisible();
    await expect(page.getByText('Visiting family')).toHaveCount(0);
  });

  test(`says when a calendar didn’t connect at ${String(width)}px`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    await page.goto('/api/calendar/callback?code=forged&state=forged');
    await expect(page.getByText('Your calendar didn’t connect. You can try again.')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Connect Google Calendar' })).toBeVisible();
    await expectAccessible(page);
  });
}
