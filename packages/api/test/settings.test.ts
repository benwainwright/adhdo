import { expect, it } from 'bun:test';
import { migratedDatabase } from '#test/support/migrated-database.ts';
import { signedInApp } from '#test/support/signed-in-app.ts';
import { greetings, settings } from '#src/schema.ts';

it('revalidates settings and greetings independently', async () => {
  const database = await migratedDatabase();
  try {
    const app = await signedInApp(database);
    const first = await app.request('/api/settings');
    expect(await first.json()).toEqual({ heading: 'Welcome' });
    const headers = { 'if-none-match': String(first.headers.get('etag')) };
    expect(await app.request('/api/settings', { headers })).toHaveProperty('status', 304);
    await database.update(greetings).set({ message: 'Hi' });
    expect(await app.request('/api/settings', { headers })).toHaveProperty('status', 304);
    const greeting = await app.request('/api/greeting');
    const greetingHeaders = { 'if-none-match': String(greeting.headers.get('etag')) };
    await database.update(settings).set({ heading: 'Home' });
    expect(await app.request('/api/greeting', { headers: greetingHeaders })).toHaveProperty(
      'status',
      304,
    );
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
