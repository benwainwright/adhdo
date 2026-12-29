import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { startMeasuring, stopMeasuring } from './measure-coverage.ts';
import { signIn } from './sign-in.ts';

for (const width of [390, 1280]) {
  test(`reads a greeting from the database at ${String(width)}px`, async ({ page }) => {
    await startMeasuring(page);
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    await signIn(page);
    await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible();
    await expect(page.getByText('Hello from PostgreSQL')).toBeVisible();
    const report = await new AxeBuilder({ page }).analyze();
    expect(report.violations).toEqual([]);
    await stopMeasuring(page);
  });
}

test('revalidates settings and the greeting and renders both cached bodies after 304s', async ({
  page,
}) => {
  const network = await page.context().newCDPSession(page);
  await network.send('Network.enable');
  const reads = new Map<string, string>();
  const unchanged = new Set<string>();
  network.on('Network.requestWillBeSent', ({ request, requestId }) => {
    if (request.method === 'GET') {
      reads.set(requestId, new URL(request.url).pathname);
    }
  });
  network.on('Network.responseReceivedExtraInfo', ({ requestId, statusCode }) => {
    if (statusCode === 304) {
      unchanged.add(requestId);
    }
  });
  await page.goto('/');
  await signIn(page);
  await expect(page.getByText('Hello from PostgreSQL')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible();
  await page.goto('/');
  await expect(page.getByText('Hello from PostgreSQL')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Welcome' })).toBeVisible();
  await expect
    .poll(() => [...unchanged].map((id) => reads.get(id)))
    .toEqual(expect.arrayContaining(['/api/greeting', '/api/settings']));
  await network.detach();
});
