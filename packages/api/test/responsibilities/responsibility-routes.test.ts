import { responsibilityList } from '@starter/core';
import { expect, it } from 'bun:test';
import { ADA, ADMIN, withAccounts } from '#test/support/accounts-app.ts';

const BATHROOM = {
  id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e',
  title: 'Clean the bathroom',
  intervalDays: 7,
};
const PATH = `/api/responsibilities/${BATHROOM.id}`;
const FIRST = `${PATH}/completions/6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f`;
const SECOND = `${PATH}/completions/7d204e30-ac77-4e20-9f51-3b4c5d6e7f80`;
const ITEM = { id: '8e315f41-bd88-4f31-a062-4c5d6e7f8091', text: 'clean bathroom' };

const readAll = async (response: Response) =>
  responsibilityList.parse(await response.json()).responsibilities;

it(
  'remembers when something was last done, however often that is sent',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    const read = async () => {
      const [only] = await readAll(await send('/api/responsibilities', { cookie }));
      return only;
    };
    const body = { ...BATHROOM, lastDoneOn: '2027-01-01' };
    const created = await send('/api/responsibilities', { method: 'POST', cookie, body });
    expect(created.status).toBe(201);
    expect(await created.json()).toMatchObject({ ...body, status: 'active', deferredUntil: null });

    await send(`${PATH}/changes`, {
      method: 'POST',
      cookie,
      body: { kind: 'defer', until: '2027-01-10' },
    });
    expect(await read()).toMatchObject({ deferredUntil: '2027-01-10' });
    const listed = await send('/api/responsibilities', { cookie });
    const tag = String(listed.headers.get('etag'));
    await send(FIRST, { method: 'PUT', cookie, body: { on: '2027-01-11' } });
    await send(FIRST, { method: 'PUT', cookie, body: { on: '2027-01-11' } });
    const changed = await send('/api/responsibilities', { cookie, tag });
    expect(changed.status).toBe(200);
    expect(await readAll(changed)).toMatchObject([
      { lastDoneOn: '2027-01-11', deferredUntil: null },
    ]);
    await send(SECOND, { method: 'PUT', cookie, body: { on: '2027-01-20' } });
    expect(await read()).toMatchObject({ lastDoneOn: '2027-01-20' });
    await send(SECOND, { method: 'DELETE', cookie });
    expect(await read()).toMatchObject({ lastDoneOn: '2027-01-11' });
  }),
);

it(
  'edits, pauses and lets go of a responsibility',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    await send('/api/responsibilities', { method: 'POST', cookie, body: BATHROOM });
    const details = { title: 'Clean both bathrooms', intervalDays: 14, estimateMinutes: 40 };
    const edited = await send(PATH, { method: 'PUT', cookie, body: details });
    expect(await edited.json()).toMatchObject({ ...details, lastDoneOn: null });
    const statuses = [];
    for (const kind of ['pause', 'resume', 'archive']) {
      const changed = await send(`${PATH}/changes`, { method: 'POST', cookie, body: { kind } });
      statuses.push(await changed.json());
    }
    expect(statuses).toMatchObject([
      { status: 'paused' },
      { status: 'active' },
      { status: 'archived' },
    ]);
  }),
);

it(
  'keeps each person’s responsibilities to themselves',
  withAccounts(async ({ approveAda, cookieFor, send }) => {
    await approveAda();
    const cookie = await cookieFor(ADMIN);
    const ada = await cookieFor(ADA);
    await send('/api/inbox', { method: 'POST', cookie, body: ITEM });
    await send(`/api/inbox/${ITEM.id}/outcome`, {
      method: 'PUT',
      cookie,
      body: { kind: 'responsibility', responsibility: BATHROOM },
    });
    await send(FIRST, { method: 'PUT', cookie, body: { on: '2027-01-11' } });
    const attempts = await Promise.all([
      send('/api/responsibilities', { method: 'POST', cookie: ada, body: BATHROOM }),
      send(PATH, { method: 'PUT', cookie: ada, body: BATHROOM }),
      send(`${PATH}/changes`, { method: 'POST', cookie: ada, body: { kind: 'archive' } }),
      send(SECOND, { method: 'PUT', cookie: ada, body: { on: '2027-02-01' } }),
      send(FIRST, { method: 'DELETE', cookie: ada }),
      send('/api/responsibilities'),
    ]);
    expect(attempts.map(({ status }) => status)).toEqual([409, 404, 404, 404, 200, 401]);
    expect(await readAll(await send('/api/responsibilities', { cookie: ada }))).toEqual([]);
    expect(await readAll(await send('/api/responsibilities', { cookie }))).toMatchObject([
      { ...BATHROOM, status: 'active', lastDoneOn: '2027-01-11' },
    ]);
  }),
);
