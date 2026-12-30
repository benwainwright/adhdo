import { expect, test } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

for (const width of [390, 1280]) {
  test(`moves between the pages at ${String(width)}px`, async ({ page, request }) => {
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    const places = ['Week', 'Inbox', 'Tasks', 'Projects', 'Responsibilities', 'Settings', 'Home'];
    for (const name of places) {
      await visit(page, name);
      await expect(page.getByRole('navigation').getByText(name, { exact: true })).toBeAttached();
      await expectAccessible(page);
    }
  });
}

test('revalidates the inbox and tasks and shows both cached bodies after 304s', async ({
  page,
  request,
}) => {
  const network = await page.context().newCDPSession(page);
  await network.send('Network.enable');
  const reads = new Map<string, string>();
  const unchanged = new Set<string>();
  network.on('Network.requestWillBeSent', ({ request: sent, requestId }) => {
    if (sent.method === 'GET') {
      reads.set(requestId, new URL(sent.url).pathname);
    }
  });
  network.on('Network.responseReceivedExtraInfo', ({ requestId, statusCode }) => {
    if (statusCode === 304) {
      unchanged.add(requestId);
    }
  });
  await signInAsNewPerson(page, request);
  await page.goto('/tasks');
  await expect(page.getByText('No tasks at the moment.')).toBeVisible();
  await page.goto('/tasks');
  await expect(page.getByText('No tasks at the moment.')).toBeVisible();
  await expect
    .poll(() => [...unchanged].map((id) => reads.get(id)))
    .toEqual(expect.arrayContaining(['/api/inbox', '/api/tasks']));
  await network.detach();
});
