import { createAdmin } from '#src/accounts/create-admin.ts';
import { createApp } from '#src/app.ts';
import type { Database } from '#src/data/repository.ts';
import { ADMIN } from './accounts-app.ts';

export async function signedInApp(database: Database) {
  await createAdmin(database, ADMIN);
  const app = createApp(database);
  const response = await app.request('/api/session', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(ADMIN),
  });
  const cookie = String(response.headers.get('set-cookie'));
  return {
    request: (path: string, { headers = {} }: { headers?: Record<string, string> } = {}) =>
      app.request(path, { headers: { ...headers, cookie } }),
  };
}
