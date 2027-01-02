import { task, taskList } from '@starter/core';
import { expect, it } from 'bun:test';
import { taskEvents } from '#src/database/schema.ts';
import { ADA, ADMIN, withAccounts } from '#test/support/accounts-app.ts';

const DENTIST = { id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e', title: 'Book dentist' };
const TAX = {
  id: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f',
  title: 'File tax return',
  dueDate: '2027-01-31',
  dueTime: '23:59',
};
const CHANGES = `/api/tasks/${DENTIST.id}/changes`;

const readTasks = async (response: Response) => taskList.parse(await response.json()).tasks;

it(
  'keeps tasks oldest first and revalidates the list',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    const empty = await send('/api/tasks', { cookie });
    const tag = String(empty.headers.get('etag'));
    expect(await readTasks(empty)).toEqual([]);
    const created = await send('/api/tasks', { method: 'POST', cookie, body: DENTIST });
    expect(created.status).toBe(201);
    expect(await created.json()).toMatchObject({ ...DENTIST, status: 'available', dueDate: null });
    const again = await send('/api/tasks', { method: 'POST', cookie, body: DENTIST });
    expect(again.status).toBe(201);
    await send('/api/tasks', { method: 'POST', cookie, body: TAX });
    const listed = await send('/api/tasks', { cookie, tag });
    expect(await readTasks(listed)).toMatchObject([DENTIST, TAX]);
  }),
);

it(
  'records each change once, however often it is sent',
  withAccounts(async ({ cookieFor, database, send }) => {
    const cookie = await cookieFor(ADMIN);
    const change = (body: unknown) => send(CHANGES, { method: 'POST', cookie, body });
    await send('/api/tasks', { method: 'POST', cookie, body: DENTIST });

    const deferred = await change({ kind: 'defer', until: '2027-02-01' });
    expect(await deferred.json()).toMatchObject({
      status: 'available',
      deferredUntil: '2027-02-01',
    });
    const waiting = await change({ kind: 'wait' });
    expect(await waiting.json()).toMatchObject({
      status: 'waiting',
      deferredUntil: null,
    });
    const completed = await change({ kind: 'complete' });
    const first = task.parse(await completed.json());
    expect(first).toMatchObject({ status: 'completed' });
    expect(first.finishedAt).not.toBeNull();
    const retried = await change({ kind: 'complete' });
    expect(await retried.json()).toEqual(first);

    expect(await readTasks(await send('/api/tasks', { cookie }))).toEqual([]);
    expect(await readTasks(await send('/api/tasks/finished', { cookie }))).toEqual([first]);
    const reopened = await change({ kind: 'reopen' });
    expect(await reopened.json()).toMatchObject({
      status: 'available',
      finishedAt: null,
    });
    await change({ kind: 'archive' });
    const events = await database.select().from(taskEvents);
    expect(events.map(({ kind }) => kind)).toEqual([
      'defer',
      'wait',
      'complete',
      'reopen',
      'archive',
    ]);
  }),
);

it(
  'edits the details without touching the status',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    const path = `/api/tasks/${DENTIST.id}`;
    await send('/api/tasks', { method: 'POST', cookie, body: DENTIST });
    await send(CHANGES, { method: 'POST', cookie, body: { kind: 'wait' } });
    const body = {
      title: 'Ring the dentist',
      estimateMinutes: 10,
      effort: 'low',
      allowedDays: ['monday', 'friday'],
    };
    const edited = await send(path, { method: 'PUT', cookie, body });
    expect(await edited.json()).toMatchObject({ ...body, status: 'waiting' });
    const refused = await send(path, { method: 'PUT', cookie, body: { ...body, title: '' } });
    expect(refused.status).toBe(400);
  }),
);

it(
  'puts a task after another, but never in a circle',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    const save = (body: unknown) => send('/api/tasks', { method: 'POST', cookie, body });
    await save(DENTIST);
    const after = await save({ ...TAX, dependsOn: [DENTIST.id] });
    expect(after.status).toBe(201);
    expect(await after.json()).toMatchObject({ dependsOn: [DENTIST.id] });
    await send(CHANGES, { method: 'POST', cookie, body: { kind: 'complete' } });
    const edit = (id: string, dependsOn: readonly string[]) =>
      send(`/api/tasks/${id}`, { method: 'PUT', cookie, body: { title: 'Edited', dependsOn } });
    const kept = await edit(TAX.id, [DENTIST.id]);
    expect(await kept.json()).toMatchObject({ dependsOn: [DENTIST.id] });
    const circular = await edit(DENTIST.id, [TAX.id]);
    expect(circular.status).toBe(400);
    expect(await circular.json()).toEqual({ error: 'These tasks would wait for each other' });
  }),
);

it(
  'refuses to put a task after one that isn’t this person’s',
  withAccounts(async ({ approveAda, cookieFor, send }) => {
    await approveAda();
    const cookie = await cookieFor(ADMIN);
    const ada = await cookieFor(ADA);
    await send('/api/tasks', { method: 'POST', cookie, body: DENTIST });
    const body = { ...TAX, dependsOn: [DENTIST.id] };
    const refused = await send('/api/tasks', { method: 'POST', cookie: ada, body });
    expect(refused.status).toBe(400);
    expect(await refused.json()).toEqual({ error: 'No such task to wait for' });
    expect(await readTasks(await send('/api/tasks', { cookie: ada }))).toEqual([]);
  }),
);

it(
  'keeps each person’s tasks to themselves',
  withAccounts(async ({ approveAda, cookieFor, send }) => {
    await approveAda();
    const cookie = await cookieFor(ADMIN);
    const ada = await cookieFor(ADA);
    await send('/api/tasks', { method: 'POST', cookie, body: DENTIST });
    const mine = await send('/api/tasks', { cookie });
    const tag = String(mine.headers.get('etag'));
    expect(await readTasks(await send('/api/tasks', { cookie: ada, tag }))).toEqual([]);
    const attempts = await Promise.all([
      send('/api/tasks', { method: 'POST', cookie: ada, body: DENTIST }),
      send(`/api/tasks/${DENTIST.id}`, { method: 'PUT', cookie: ada, body: { title: 'Mine' } }),
      send(CHANGES, { method: 'POST', cookie: ada, body: { kind: 'complete' } }),
      send('/api/tasks/nonsense/changes', {
        method: 'POST',
        cookie: ada,
        body: { kind: 'complete' },
      }),
      send('/api/tasks'),
      send('/api/tasks/finished'),
    ]);
    expect(attempts.map(({ status }) => status)).toEqual([409, 404, 404, 404, 401, 401]);
    expect(await readTasks(await send('/api/tasks', { cookie }))).toMatchObject([DENTIST]);
  }),
);
