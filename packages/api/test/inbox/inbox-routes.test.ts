import { inboxList } from '@starter/core';
import { expect, it } from 'bun:test';
import { inboxItems } from '#src/database/schema.ts';
import { ADA, ADMIN, withAccounts } from '#test/support/accounts-app.ts';

const DENTIST = { id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e', text: 'book dentist' };
const BATHROOM = { id: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f', text: 'clean bathroom' };

it(
  'keeps what was captured, newest first, and revalidates the list',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    const empty = await send('/api/inbox', { cookie });
    expect(await empty.json()).toEqual({ items: [] });
    const tag = String(empty.headers.get('etag'));
    expect(await send('/api/inbox', { cookie, tag })).toHaveProperty('status', 304);
    const captured = await send('/api/inbox', { method: 'POST', cookie, body: DENTIST });
    expect(captured.status).toBe(201);
    expect(await captured.json()).toMatchObject(DENTIST);
    await send('/api/inbox', { method: 'POST', cookie, body: BATHROOM });
    const listed = await send('/api/inbox', { cookie, tag });
    expect(listed.status).toBe(200);
    expect(inboxList.parse(await listed.json()).items).toMatchObject([BATHROOM, DENTIST]);
  }),
);

it(
  'captures an item once however often it is sent',
  withAccounts(async ({ cookieFor, database, send }) => {
    const cookie = await cookieFor(ADMIN);
    const first = await send('/api/inbox', { method: 'POST', cookie, body: DENTIST });
    const second = await send('/api/inbox', { method: 'POST', cookie, body: DENTIST });
    expect(second.status).toBe(201);
    expect(await second.json()).toEqual(await first.json());
    expect(await database.select().from(inboxItems)).toHaveLength(1);
  }),
);

it(
  'keeps each person’s inbox to themselves',
  withAccounts(async ({ approveAda, cookieFor, send }) => {
    await approveAda();
    const admin = await cookieFor(ADMIN);
    const ada = await cookieFor(ADA);
    await send('/api/inbox', { method: 'POST', cookie: admin, body: DENTIST });
    const mine = await send('/api/inbox', { cookie: admin });
    const tag = String(mine.headers.get('etag'));
    const theirs = await send('/api/inbox', { cookie: ada, tag });
    expect(await theirs.json()).toEqual({ items: [] });
    const taken = await send('/api/inbox', { method: 'POST', cookie: ada, body: DENTIST });
    expect(taken.status).toBe(409);
    expect(await taken.text()).not.toContain(DENTIST.text);
    expect(await send('/api/inbox')).toHaveProperty('status', 401);
    const anonymous = await send('/api/inbox', { method: 'POST', body: BATHROOM });
    expect(anonymous.status).toBe(401);
  }),
);

it(
  'refuses an item without any text',
  withAccounts(async ({ cookieFor, database, send }) => {
    const cookie = await cookieFor(ADMIN);
    const body = { ...DENTIST, text: ' ' };
    const response = await send('/api/inbox', { method: 'POST', cookie, body });
    expect(response.status).toBe(400);
    expect(await database.select().from(inboxItems)).toEqual([]);
  }),
);
