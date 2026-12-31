import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { expect, test, type Page } from '@playwright/test';
import { expectAccessible } from './expect-accessible.ts';
import { signInAsNewPerson } from './new-person.ts';
import { visit } from './visit.ts';

async function createKey(page: Page, access: string) {
  await visit(page, 'Settings');
  await page.getByLabel('What’s it for?').fill('My phone');
  await page.getByLabel('What can it do?').selectOption(access);
  await page.getByRole('button', { name: 'Create a key' }).click();
  const created = page.getByRole('region', { name: 'Your new key' });
  await expect(created).toBeVisible();
  await expectAccessible(page);
  const secret = await created.locator('code').textContent();
  await page.getByRole('button', { name: 'I’ve kept it' }).click();
  await expect(created).toHaveCount(0);
  return { authorization: `Bearer ${String(secret)}` };
}

for (const width of [390, 1280]) {
  test(`adds to the inbox from a phone shortcut at ${String(width)}px`, async ({
    page,
    request,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await signInAsNewPerson(page, request);
    const headers = await createKey(page, 'capture');
    const sent = await request.post('/api/inbox', { headers, data: { text: 'book dentist' } });
    expect(sent.status()).toBe(201);
    await page.goto('/inbox');
    await expect(page.getByRole('button', { name: 'Delete: book dentist' })).toBeVisible();
    await visit(page, 'Settings');
    await page.getByRole('button', { name: 'Remove the key for My phone' }).click();
    const question = page.getByRole('dialog', { name: 'Remove the key for My phone?' });
    await expect(question).toBeVisible();
    await expectAccessible(page);
    await question.getByRole('button', { name: 'Remove' }).click();
    await expect(page.getByText(/^Removed the key for My phone/)).toBeVisible();
    const refused = await request.post('/api/inbox', { headers, data: { text: 'too late' } });
    expect(refused.status()).toBe(401);
  });
}

test('lets an assistant add a task that then shows in the app', async ({
  page,
  request,
  baseURL,
}) => {
  await signInAsNewPerson(page, request);
  const headers = await createKey(page, 'change');
  const client = new Client({ name: 'journey', version: '1.0.0' });
  const address = new URL('/api/mcp', baseURL);
  await client.connect(new StreamableHTTPClientTransport(address, { requestInit: { headers } }));
  await client.callTool({ name: 'create_task', arguments: { task: { title: 'Call the vet' } } });
  await client.close();
  await page.goto('/tasks');
  await expect(page.getByRole('heading', { name: 'Call the vet' })).toBeVisible();
});
