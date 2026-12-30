import { accountList } from '@starter/core';
import { createAdmin } from '#src/accounts/create-admin.ts';
import { createApp, type AppOptions } from '#src/app.ts';
import { migratedDatabase } from './migrated-database.ts';

export const ADMIN = { email: 'admin@example.com', password: 'admin password' };
export const ADA = { email: 'ada@example.com', password: 'a long password' };

interface Sent {
  method?: string;
  body?: unknown;
  cookie?: string;
  tag?: string;
}

export async function accountsApp(options: AppOptions = {}) {
  const database = await migratedDatabase();
  await createAdmin(database, ADMIN);
  const app = createApp(database, options);

  const send = (path: string, { method = 'GET', body, cookie = '', tag = '' }: Sent = {}) =>
    app.request(path, {
      method,
      headers: { 'content-type': 'application/json', cookie, 'if-none-match': tag },
      ...(body !== undefined && { body: JSON.stringify(body) }),
    });

  const signIn = (body: unknown) => send('/api/session', { method: 'POST', body });

  const cookieFor = async (body: unknown) => {
    const response = await signIn(body);
    return String(response.headers.get('set-cookie')).split(';', 1)[0] ?? '';
  };

  const register = (body: unknown) => send('/api/registrations', { method: 'POST', body });

  const idOf = async (email: string) => {
    const response = await send('/api/accounts', { cookie: await cookieFor(ADMIN) });
    const { accounts } = accountList.parse(await response.json());
    return String(accounts.find((account) => account.email === email)?.id);
  };

  const approve = (id: string, cookie: string) =>
    send(`/api/accounts/${id}/approval`, { method: 'POST', cookie });

  const approveAda = async () => {
    await register(ADA);
    await approve(await idOf(ADA.email), await cookieFor(ADMIN));
  };

  return { database, app, send, signIn, cookieFor, register, idOf, approve, approveAda };
}

type Api = Awaited<ReturnType<typeof accountsApp>>;

export const withAccounts =
  (check: (api: Api) => Promise<void>, options?: AppOptions) => async () => {
    const api = await accountsApp(options);
    try {
      await check(api);
    } finally {
      await api.database.$client.close();
    }
  };
