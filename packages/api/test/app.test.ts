import { sql } from 'drizzle-orm';
import { expect, it } from 'bun:test';
import { createApp } from '#src/app.ts';
import { openLocalDatabase } from '#src/local-database.ts';
import { signedInApp } from '#test/support/signed-in-app.ts';

it('answers people who have signed in from a newly migrated database', async () => {
  const database = await openLocalDatabase();
  const app = await signedInApp(database);
  const anonymous = createApp(database);
  expect(await anonymous.request('/api/tasks')).toHaveProperty('status', 401);
  const response = await app.request('/api/tasks');
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ tasks: [] });
  const tag = String(response.headers.get('etag'));
  expect(tag).toMatch(/^W\/"/);
  expect(response.headers.get('cache-control')).toBe('private, no-cache');
  expect(response.headers.get('vary')).toBe('cookie');
  const headers = { 'if-none-match': tag };
  expect(await app.request('/api/tasks', { headers })).toHaveProperty('status', 304);
  await database.execute(sql`CREATE TABLE unrelated (id integer)`);
  await database.execute(sql`INSERT INTO unrelated VALUES (1)`);
  expect(await app.request('/api/tasks', { headers })).toHaveProperty('status', 304);
  await database.$client.close();
});
