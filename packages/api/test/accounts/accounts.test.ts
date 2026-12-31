import { accountList } from '@starter/core';
import { describe, expect, it } from 'bun:test';
import { createAdmin } from '#src/accounts/create-admin.ts';
import { sessions, users } from '#src/database/schema.ts';
import { ADA, ADMIN, withAccounts } from '#test/support/accounts-app.ts';

const GRACE = { email: 'grace@example.com', password: 'another password' };

describe('registering', () => {
  it(
    'creates a pending member who can’t sign in, whatever else the request asks for',
    withAccounts(async ({ database, register, signIn }) => {
      const response = await register({ ...ADA, role: 'admin', status: 'active' });
      expect(response.status).toBe(201);
      expect(await response.json()).toEqual({ status: 'pending' });
      const refused = await signIn(ADA);
      expect(refused.status).toBe(403);
      expect(refused.headers.get('set-cookie')).toBeNull();
      expect(await database.select().from(sessions)).toEqual([]);
      const saved = await database.select().from(users);
      expect(JSON.stringify(saved)).not.toContain(ADA.password);
    }),
  );

  it(
    'refuses an email that’s taken, in any case, and keeps its password',
    withAccounts(async ({ approveAda, register, signIn }) => {
      await approveAda();
      const again = await register({ ...GRACE, email: 'ADA@example.com' });
      expect(again.status).toBe(409);
      expect(await signIn(ADA)).toHaveProperty('status', 200);
    }),
  );

  it(
    'refuses invalid details, and JSON sent as text by another site’s form',
    withAccounts(async ({ app, register }) => {
      expect(await register({})).toHaveProperty('status', 400);
      expect(await register({ ...ADA, password: 'short' })).toHaveProperty('status', 400);
      const disguised = await app.request('/api/registrations', {
        method: 'POST',
        headers: { 'content-type': 'text/plain' },
        body: JSON.stringify(ADA),
      });
      expect(disguised.status).toBe(400);
    }),
  );
});

describe('approving', () => {
  it(
    'lets the member sign in, and can be repeated',
    withAccounts(async ({ approve, cookieFor, idOf, register, signIn }) => {
      await register(ADA);
      const id = await idOf(ADA.email);
      const admin = await cookieFor(ADMIN);
      await approve(id, admin);
      const response = await approve(id, admin);
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({
        id,
        email: ADA.email,
        role: 'member',
        status: 'active',
      });
      expect(await signIn(ADA)).toHaveProperty('status', 200);
    }),
  );

  it(
    'is for the administrator only',
    withAccounts(async ({ approve, approveAda, cookieFor, idOf, register, send, signIn }) => {
      await approveAda();
      await register(GRACE);
      const id = await idOf(GRACE.email);
      const cookie = await cookieFor(ADA);
      expect(await approve(id, '')).toHaveProperty('status', 401);
      expect(await approve(id, cookie)).toHaveProperty('status', 403);
      expect(await send('/api/accounts')).toHaveProperty('status', 401);
      expect(await send('/api/accounts', { cookie })).toHaveProperty('status', 403);
      expect(await signIn(GRACE)).toHaveProperty('status', 403);
    }),
  );

  it(
    'finds no account for an unknown or malformed ID',
    withAccounts(async ({ approve, cookieFor }) => {
      const admin = await cookieFor(ADMIN);
      expect(await approve('nonsense', admin)).toHaveProperty('status', 404);
      expect(await approve(crypto.randomUUID(), admin)).toHaveProperty('status', 404);
    }),
  );

  it(
    'lists accounts without their passwords, and revalidates when one registers',
    withAccounts(async ({ cookieFor, register, send }) => {
      const cookie = await cookieFor(ADMIN);
      const first = await send('/api/accounts', { cookie });
      const body = await first.text();
      expect(body).not.toContain('assword');
      expect(accountList.parse(JSON.parse(body)).accounts).toMatchObject([
        { email: ADMIN.email, role: 'admin', status: 'active' },
      ]);
      const tag = String(first.headers.get('etag'));
      expect(await send('/api/accounts', { cookie, tag })).toHaveProperty('status', 304);
      await register(ADA);
      expect(await send('/api/accounts', { cookie, tag })).toHaveProperty('status', 200);
      expect(await send('/api/accounts', { tag })).toHaveProperty('status', 401);
    }),
  );
});

describe('sessions', () => {
  it(
    'uses a cookie that scripts and other sites can’t use, and saves only its hash',
    withAccounts(async ({ database, signIn }) => {
      const response = await signIn(ADMIN);
      const cookie = String(response.headers.get('set-cookie'));
      expect(cookie).toContain('HttpOnly');
      expect(cookie).toContain('Secure');
      expect(cookie).toContain('SameSite=Lax');
      expect(cookie).toContain('Path=/');
      const [saved] = await database.select().from(sessions);
      expect(cookie).not.toContain(String(saved?.tokenHash));
    }),
  );

  it(
    'answers a wrong password and an unknown email alike',
    withAccounts(async ({ signIn }) => {
      const wrong = await signIn({ ...ADMIN, password: 'wrong' });
      const unknown = await signIn(ADA);
      expect([wrong.status, unknown.status]).toEqual([401, 401]);
      expect(await wrong.text()).toBe(await unknown.text());
    }),
  );

  it(
    'says who is signed in, never reusing one person’s answer for another',
    withAccounts(async ({ approveAda, cookieFor, send }) => {
      await approveAda();
      const cookie = await cookieFor(ADMIN);
      const mine = await send('/api/session', { cookie });
      expect(await mine.json()).toMatchObject({ user: { email: ADMIN.email, role: 'admin' } });
      const tag = String(mine.headers.get('etag'));
      expect(await send('/api/session', { cookie, tag })).toHaveProperty('status', 304);
      const theirs = await send('/api/session', { cookie: await cookieFor(ADA), tag });
      expect(await theirs.json()).toMatchObject({ user: { email: ADA.email } });
      const nobody = await send('/api/session', { tag });
      expect(await nobody.json()).toEqual({ user: null });
    }),
  );

  it(
    'ends the session on the server when signing out',
    withAccounts(async ({ cookieFor, send }) => {
      const cookie = await cookieFor(ADMIN);
      const response = await send('/api/session', { method: 'DELETE', cookie });
      expect(await response.json()).toEqual({ user: null });
      expect(response.headers.get('set-cookie')).toContain('Max-Age=0');
      expect(await send('/api/accounts', { cookie })).toHaveProperty('status', 401);
      expect(await send('/api/session', { method: 'DELETE' })).toHaveProperty('status', 200);
    }),
  );

  it(
    'stops at once when it expires or the account stops being active',
    withAccounts(async ({ cookieFor, database, send, signIn }) => {
      const cookie = await cookieFor(ADMIN);
      await database.update(users).set({ status: 'pending' });
      expect(await send('/api/accounts', { cookie })).toHaveProperty('status', 401);
      await database.update(users).set({ status: 'active' });
      expect(await send('/api/accounts', { cookie })).toHaveProperty('status', 200);
      await database.update(sessions).set({ expiresAt: new Date(0) });
      expect(await send('/api/accounts', { cookie })).toHaveProperty('status', 401);
      await signIn(ADMIN);
      expect(await database.select().from(sessions)).toHaveLength(1);
    }),
  );
});

describe('creating the administrator', () => {
  it(
    'takes over an existing account, replacing its password and sessions',
    withAccounts(async ({ approveAda, cookieFor, database, send, signIn }) => {
      await approveAda();
      const old = await cookieFor(ADA);
      const replaced = { ...ADA, password: 'replaced password' };
      await createAdmin(database, replaced);
      expect(await send('/api/accounts', { cookie: old })).toHaveProperty('status', 401);
      expect(await signIn(ADA)).toHaveProperty('status', 401);
      const cookie = await cookieFor(replaced);
      expect(await send('/api/accounts', { cookie })).toHaveProperty('status', 200);
    }),
  );

  it(
    'refuses missing details',
    withAccounts(async ({ database }) => {
      const missing = createAdmin(database, { email: undefined, password: undefined });
      await expect(missing).rejects.toThrow();
    }),
  );
});
