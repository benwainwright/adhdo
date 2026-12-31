import { accessKeyList, createdAccessKey, inboxList } from '@starter/core';
import { expect, it } from 'bun:test';
import { isKeyAllowed } from '#src/access-keys/is-key-allowed.ts';
import { ADA, ADMIN, withAccounts } from '#test/support/accounts-app.ts';
import { createKeyWith } from '#test/support/create-key.ts';

const PLAN = { mode: 'steady', objectives: [], reflection: '' };

it(
  'lets a phone add to its owner’s inbox and nothing else',
  withAccounts(async ({ app, send, cookieFor }) => {
    const cookie = await cookieFor(ADMIN);
    const { secret } = await createKeyWith(send, cookie)('capture');
    const headers = { authorization: `Bearer ${secret}`, 'content-type': 'application/json' };
    const body = JSON.stringify({ text: 'book dentist' });
    const captured = await app.request('/api/inbox', { method: 'POST', headers, body });
    expect(captured.status).toBe(201);
    const inbox = await send('/api/inbox', { cookie });
    expect(inboxList.parse(await inbox.json()).items).toMatchObject([{ text: 'book dentist' }]);
    expect(await app.request('/api/inbox', { headers })).toHaveProperty('status', 403);
    expect(await app.request('/api/session', { headers })).toHaveProperty('status', 403);
  }),
);

it(
  'lists keys without their secrets, and stops one that is removed',
  withAccounts(async ({ app, approveAda, send, cookieFor }) => {
    await approveAda();
    const cookie = await cookieFor(ADMIN);
    const ada = await cookieFor(ADA);
    const { id, secret, body } = await createKeyWith(send, cookie)('read');
    const readKeys = async (owner: string) => {
      const response = await send('/api/access-keys', { cookie: owner });
      const text = await response.text();
      expect(text).not.toContain(secret);
      return accessKeyList.parse(JSON.parse(text)).keys;
    };
    const useKey = () =>
      app.request('/api/tasks', { headers: { authorization: `Bearer ${secret}` } });
    expect(await readKeys(cookie)).toMatchObject([{ ...body, lastUsedAt: null }]);
    expect(await readKeys(ada)).toEqual([]);
    expect(await useKey()).toHaveProperty('status', 200);
    const [used] = await readKeys(cookie);
    expect(used?.lastUsedAt).not.toBeNull();
    await useKey();
    expect(await readKeys(cookie)).toMatchObject([{ lastUsedAt: used?.lastUsedAt }]);
    const again = await send('/api/access-keys', { method: 'POST', cookie, body });
    expect(again.status).toBe(409);
    await send(`/api/access-keys/${id}`, { method: 'DELETE', cookie: ada });
    expect(await useKey()).toHaveProperty('status', 200);
    await send(`/api/access-keys/${id}`, { method: 'DELETE', cookie });
    expect(await useKey()).toHaveProperty('status', 401);
  }),
);

it(
  'replaces the secret of a key that was never used, but only for its owner',
  withAccounts(async ({ app, approveAda, send, cookieFor }) => {
    await approveAda();
    const cookie = await cookieFor(ADMIN);
    const { secret, body } = await createKeyWith(send, cookie)('read');
    const createAgain = (owner: string) =>
      send('/api/access-keys', { method: 'POST', cookie: owner, body });
    const tryKey = (key: string) =>
      app.request('/api/tasks', { headers: { authorization: `Bearer ${key}` } });
    expect(await createAgain(await cookieFor(ADA))).toHaveProperty('status', 409);
    const again = await createAgain(cookie);
    expect(again.status).toBe(201);
    const replacement = createdAccessKey.parse(await again.json()).secret;
    expect(await tryKey(secret)).toHaveProperty('status', 401);
    expect(await tryKey(replacement)).toHaveProperty('status', 200);
    const listed = await send('/api/access-keys', { cookie });
    expect(accessKeyList.parse(await listed.json()).keys).toHaveLength(1);
  }),
);

it(
  'never lets a key approve a plan',
  withAccounts(async ({ app, send, cookieFor }) => {
    const { secret } = await createKeyWith(send, await cookieFor(ADMIN))('change');
    const headers = { authorization: `Bearer ${secret}`, 'content-type': 'application/json' };
    const sent = { method: 'PUT', headers, body: JSON.stringify(PLAN) };
    expect(await app.request('/api/plans/2027-01-04', sent)).toHaveProperty('status', 403);
  }),
);

it.each([
  { access: 'read', method: 'GET', path: '/api/tasks', isAllowed: true },
  { access: 'read', method: 'POST', path: '/api/mcp', isAllowed: true },
  { access: 'read', method: 'POST', path: '/api/tasks', isAllowed: false },
  { access: 'change', method: 'POST', path: '/api/tasks', isAllowed: true },
  { access: 'change', method: 'GET', path: '/api/accounts', isAllowed: false },
  { access: 'change', method: 'GET', path: '/api/access-keys', isAllowed: false },
  { access: 'change', method: 'GET', path: '/api/calendar', isAllowed: false },
  { access: 'change', method: 'PUT', path: '/api/preferences', isAllowed: false },
  { access: 'change', method: 'GET', path: '/', isAllowed: false },
] as const)(
  'answers $isAllowed for $access: $method $path',
  ({ access, isAllowed, ...request }) => {
    expect(isKeyAllowed(access, request)).toBe(isAllowed);
  },
);
