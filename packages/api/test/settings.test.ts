import { sql } from 'drizzle-orm';
import { expect, it } from 'bun:test';
import { migratedDatabase } from '#test/support/migrated-database.ts';
import { signedInApp } from '#test/support/signed-in-app.ts';
import { settings } from '#src/schema.ts';

it('sends the settings again only when they change', async () => {
  const database = await migratedDatabase();
  try {
    const app = await signedInApp(database);
    const first = await app.request('/api/settings');
    expect(await first.json()).toEqual({ heading: 'Welcome' });
    const headers = { 'if-none-match': String(first.headers.get('etag')) };
    expect(await app.request('/api/settings', { headers })).toHaveProperty('status', 304);
    await database.execute(sql`UPDATE users SET role = role`);
    expect(await app.request('/api/settings', { headers })).toHaveProperty('status', 304);
    await database.update(settings).set({ heading: 'Home' });
    const changed = await app.request('/api/settings', { headers });
    expect(changed.status).toBe(200);
    expect(changed.headers.get('etag')).not.toBe(first.headers.get('etag'));
    expect(await changed.json()).toEqual({ heading: 'Home' });
    await database.delete(settings);
    const missing = await app.request('/api/settings', { headers });
    expect(missing.status).toBe(503);
    expect(missing.headers.get('etag')).toBeNull();
  } finally {
    await database.$client.close();
  }
});
