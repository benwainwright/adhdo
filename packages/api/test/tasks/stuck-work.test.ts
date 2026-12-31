import { engagement as engagementSchema, project, projectList, task } from '@starter/core';
import { eq } from 'drizzle-orm';
import { expect, it } from 'bun:test';
import { engagement, projects, taskEvents, tasks } from '#src/database/schema.ts';
import { ADMIN, withAccounts } from '#test/support/accounts-app.ts';

const LONG_AGO = new Date('2026-01-01T09:00:00.000Z');
const SHELVES = { id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e', title: 'Build shelves' };
const MEASURE = {
  id: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f',
  title: 'Measure the alcove',
  projectId: SHELVES.id,
};

it(
  'counts how often a task is put off, until someone says it still matters',
  withAccounts(async ({ cookieFor, database, send }) => {
    const cookie = await cookieFor(ADMIN);
    const change = async (body: unknown) => {
      const path = `/api/tasks/${MEASURE.id}/changes`;
      const response = await send(path, { method: 'POST', cookie, body });
      return task.parse(await response.json());
    };
    await send('/api/tasks', { method: 'POST', cookie, body: { ...MEASURE, projectId: null } });
    await change({ kind: 'defer', until: '2027-02-01' });
    const again = await change({ kind: 'defer', until: '2027-02-02' });
    expect(again).toMatchObject({ timesDeferred: 2, deferredUntil: '2027-02-02' });
    expect(await change({ kind: 'reopen' })).toMatchObject({ timesDeferred: 1 });
    await database.update(tasks).set({ consideredAt: LONG_AGO });
    const kept = await change({ kind: 'keep' });
    expect(kept).toMatchObject({ timesDeferred: 0, status: 'available', deferredUntil: null });
    expect(kept.consideredAt > LONG_AGO.toISOString()).toBe(true);
    const events = await database.select().from(taskEvents);
    expect(events.map(({ kind }) => kind)).toEqual(['defer', 'defer', 'reopen', 'keep']);
  }),
);

it(
  'remembers what got in the way, until it is broken down or stops mattering',
  withAccounts(async ({ cookieFor, database, send }) => {
    const cookie = await cookieFor(ADMIN);
    const post = async (path: string, body: unknown) => {
      const response = await send(`/api/tasks${path}`, { method: 'POST', cookie, body });
      return task.parse(await response.json());
    };
    const change = (body: unknown) => post(`/${MEASURE.id}/changes`, body);
    const added = await post('', { ...MEASURE, projectId: null });
    expect(added.obstacle).toBeNull();
    const until = '2027-02-01';
    const tired = await change({ kind: 'defer', until, obstacle: 'tiring' });
    expect(tired.obstacle).toBe('tiring');
    const corrected = await change({ kind: 'defer', until, obstacle: 'dreaded' });
    expect(corrected.obstacle).toBe('dreaded');
    expect(await change({ kind: 'reopen' })).toMatchObject({ obstacle: 'dreaded' });
    expect(await change({ kind: 'keep', obstacle: 'no-time' })).toMatchObject({
      obstacle: 'no-time',
      timesDeferred: 0,
    });
    const steps = [{ id: SHELVES.id, title: 'Find the tape measure' }];
    expect(await post(`/${MEASURE.id}/steps`, { steps })).toMatchObject({ obstacle: null });
    await change({ kind: 'keep', obstacle: 'unclear' });
    expect(await change({ kind: 'keep' })).toMatchObject({ obstacle: null });
    const events = await database.select().from(taskEvents);
    expect(events.map(({ obstacle }) => obstacle)).toEqual([
      'tiring',
      'dreaded',
      'dreaded',
      'no-time',
      'unclear',
      null,
    ]);
  }),
);

it(
  'knows when a project last moved',
  withAccounts(async ({ cookieFor, database, send }) => {
    const cookie = await cookieFor(ADMIN);
    const readMoved = async () => {
      const response = await send('/api/projects', { cookie });
      return projectList.parse(await response.json()).projects[0]?.movedAt;
    };
    await send('/api/projects', { method: 'POST', cookie, body: SHELVES });
    await database.update(projects).set({ consideredAt: LONG_AGO });
    expect(await readMoved()).toBe(LONG_AGO.toISOString());
    const step = await send('/api/tasks', { method: 'POST', cookie, body: MEASURE });
    const { createdAt } = task.parse(await step.json());
    expect(await readMoved()).toBe(createdAt);
    await database.update(tasks).set({ createdAt: LONG_AGO });
    const done = await send(`/api/tasks/${MEASURE.id}/changes`, {
      method: 'POST',
      cookie,
      body: { kind: 'complete' },
    });
    const { finishedAt } = task.parse(await done.json());
    expect(await readMoved()).toBe(String(finishedAt));
    await database.update(tasks).set({ finishedAt: LONG_AGO });
    const kept = await send(`/api/projects/${SHELVES.id}/changes`, {
      method: 'POST',
      cookie,
      body: { kind: 'keep' },
    });
    const { status, movedAt } = project.parse(await kept.json());
    expect(status).toBe('active');
    expect(movedAt > LONG_AGO.toISOString()).toBe(true);
  }),
);

it(
  'remembers when someone last did something, but not that they looked or signed in',
  withAccounts(async ({ cookieFor, database, idOf, send }) => {
    const cookie = await cookieFor(ADMIN);
    const readLast = async () => {
      const response = await send('/api/engagement', { cookie });
      return engagementSchema.parse(await response.json()).lastActiveAt;
    };
    await send('/api/tasks', { cookie });
    await send('/api/tasks', { method: 'POST', cookie, body: { title: '' } });
    expect(await readLast()).toBeNull();
    await send('/api/projects', { method: 'POST', cookie, body: SHELVES });
    const first = await readLast();
    expect(first).not.toBeNull();
    await send('/api/tasks', { method: 'POST', cookie, body: MEASURE });
    expect(await readLast()).toBe(first);
    const owner = eq(engagement.ownerId, await idOf(ADMIN.email));
    await database.update(engagement).set({ lastActiveAt: LONG_AGO }).where(owner);
    expect(await readLast()).toBe(LONG_AGO.toISOString());
    await send(`/api/tasks/${MEASURE.id}/changes`, {
      method: 'POST',
      cookie,
      body: { kind: 'wait' },
    });
    expect(String(await readLast()) > LONG_AGO.toISOString()).toBe(true);
    const signedOut = await send('/api/engagement');
    expect(signedOut.status).toBe(401);
  }),
);
