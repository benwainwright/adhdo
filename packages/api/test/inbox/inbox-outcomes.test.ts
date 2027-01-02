import { inboxList, taskList } from '@starter/core';
import { expect, it } from 'bun:test';
import { ADA, ADMIN, withAccounts } from '#test/support/accounts-app.ts';

const ITEM = { id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e', text: 'dentist, tooth hurts' };
const TASK = { id: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f', title: 'Book dentist' };
const OUTCOME = `/api/inbox/${ITEM.id}/outcome`;

const readItems = async (response: Response) => inboxList.parse(await response.json()).items;

it(
  'turns an item into a task once, keeping what was first written',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    const put = (body: unknown) => send(OUTCOME, { method: 'PUT', cookie, body });
    await send('/api/inbox', { method: 'POST', cookie, body: ITEM });
    expect(await put({ kind: 'task', task: TASK })).toHaveProperty('status', 200);
    expect(await put({ kind: 'task', task: TASK })).toHaveProperty('status', 200);
    const another = { ...TASK, id: crypto.randomUUID() };
    expect(await put({ kind: 'task', task: another })).toHaveProperty('status', 409);
    expect(await put({ kind: 'unprocessed' })).toHaveProperty('status', 409);
    expect(await readItems(await send('/api/inbox', { cookie }))).toEqual([]);
    const listed = await send('/api/tasks', { cookie });
    expect(taskList.parse(await listed.json()).tasks).toMatchObject([
      { ...TASK, originalText: ITEM.text },
    ]);
  }),
);

it(
  'keeps notes apart, and puts one or a discarded item back',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    const put = (kind: string) => send(OUTCOME, { method: 'PUT', cookie, body: { kind } });
    await send('/api/inbox', { method: 'POST', cookie, body: ITEM });
    await put('note');
    expect(await readItems(await send('/api/inbox', { cookie }))).toEqual([]);
    expect(await readItems(await send('/api/notes', { cookie }))).toMatchObject([ITEM]);
    await put('discarded');
    expect(await readItems(await send('/api/notes', { cookie }))).toEqual([]);
    await put('unprocessed');
    expect(await readItems(await send('/api/inbox', { cookie }))).toMatchObject([ITEM]);
  }),
);

it(
  'leaves an item alone when its task would come after an unknown one',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    await send('/api/inbox', { method: 'POST', cookie, body: ITEM });
    const body = { kind: 'task', task: { ...TASK, dependsOn: [crypto.randomUUID()] } };
    const refused = await send(OUTCOME, { method: 'PUT', cookie, body });
    expect(refused.status).toBe(400);
    expect(await readItems(await send('/api/inbox', { cookie }))).toMatchObject([ITEM]);
  }),
);

it(
  'changes only the owner’s items',
  withAccounts(async ({ approveAda, cookieFor, send }) => {
    await approveAda();
    const cookie = await cookieFor(ADMIN);
    const ada = await cookieFor(ADA);
    await send('/api/inbox', { method: 'POST', cookie, body: ITEM });
    await send('/api/tasks', { method: 'POST', cookie: ada, body: TASK });
    const body = { kind: 'task', task: TASK };
    const theirs = await send(OUTCOME, { method: 'PUT', cookie: ada, body });
    expect(theirs.status).toBe(404);
    const taken = await send(OUTCOME, { method: 'PUT', cookie, body });
    expect(taken.status).toBe(409);
    expect(await readItems(await send('/api/inbox', { cookie }))).toMatchObject([ITEM]);
  }),
);
