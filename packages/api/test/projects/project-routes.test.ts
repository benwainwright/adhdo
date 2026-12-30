import { projectList, taskList } from '@starter/core';
import { expect, it } from 'bun:test';
import { ADA, ADMIN, withAccounts } from '#test/support/accounts-app.ts';

const SHELVES = { id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e', title: 'Build shelves' };
const MEASURE = {
  id: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f',
  title: 'Measure the alcove',
  projectId: SHELVES.id,
};
const ITEM = { id: '7d204e30-ac77-4e20-9f51-3b4c5d6e7f80', text: 'build shelves' };

const readProjects = async (response: Response) =>
  projectList.parse(await response.json()).projects;

it(
  'keeps projects, their changes and their steps',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    const change = (kind: string) =>
      send(`/api/projects/${SHELVES.id}/changes`, { method: 'POST', cookie, body: { kind } });
    const created = await send('/api/projects', { method: 'POST', cookie, body: SHELVES });
    expect(created.status).toBe(201);
    const step = await send('/api/tasks', { method: 'POST', cookie, body: MEASURE });
    expect(await step.json()).toMatchObject(MEASURE);

    const paused = await change('pause');
    expect(await paused.json()).toMatchObject({ status: 'paused', finishedAt: null });
    const finished = await change('complete');
    expect(await finished.json()).toMatchObject({
      status: 'completed',
      finishedAt: expect.any(String) as unknown,
    });
    const archived = await change('archive');
    expect(await archived.json()).toMatchObject({ status: 'archived' });
    const resumed = await change('resume');
    expect(await resumed.json()).toMatchObject({ status: 'active', finishedAt: null });

    const body = { title: 'Build bookshelves', outcome: 'Books off the floor' };
    await send(`/api/projects/${SHELVES.id}`, { method: 'PUT', cookie, body });
    expect(await readProjects(await send('/api/projects', { cookie }))).toMatchObject([
      { ...body, id: SHELVES.id },
    ]);
    const tasks = await send('/api/tasks', { cookie });
    expect(taskList.parse(await tasks.json()).tasks).toMatchObject([MEASURE]);
  }),
);

it(
  'turns something from the inbox into a project',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    await send('/api/inbox', { method: 'POST', cookie, body: ITEM });
    const sorted = await send(`/api/inbox/${ITEM.id}/outcome`, {
      method: 'PUT',
      cookie,
      body: { kind: 'project', project: SHELVES },
    });
    expect(await sorted.json()).toEqual({ kind: 'project' });
    expect(await readProjects(await send('/api/projects', { cookie }))).toMatchObject([SHELVES]);
  }),
);

it(
  'keeps each person’s projects to themselves',
  withAccounts(async ({ approveAda, cookieFor, send }) => {
    await approveAda();
    const cookie = await cookieFor(ADMIN);
    const ada = await cookieFor(ADA);
    await send('/api/projects', { method: 'POST', cookie, body: SHELVES });
    await send('/api/inbox', { method: 'POST', cookie: ada, body: ITEM });
    const loose = { ...MEASURE, projectId: null };
    await send('/api/tasks', { method: 'POST', cookie: ada, body: loose });
    const theirs = `/api/projects/${SHELVES.id}`;
    const attempts = await Promise.all([
      send('/api/projects', { method: 'POST', cookie: ada, body: SHELVES }),
      send(theirs, { method: 'PUT', cookie: ada, body: { title: 'Mine' } }),
      send(`${theirs}/changes`, { method: 'POST', cookie: ada, body: { kind: 'pause' } }),
      send('/api/tasks', { method: 'POST', cookie: ada, body: MEASURE }),
      send(`/api/tasks/${MEASURE.id}`, { method: 'PUT', cookie: ada, body: MEASURE }),
      send(`/api/inbox/${ITEM.id}/outcome`, {
        method: 'PUT',
        cookie: ada,
        body: { kind: 'task', task: { ...MEASURE, id: crypto.randomUUID() } },
      }),
      send('/api/projects'),
    ]);
    expect(attempts.map(({ status }) => status)).toEqual([409, 404, 404, 400, 400, 400, 401]);
    expect(await readProjects(await send('/api/projects', { cookie: ada }))).toEqual([]);
    expect(await readProjects(await send('/api/projects', { cookie }))).toMatchObject([
      { ...SHELVES, status: 'active' },
    ]);
  }),
);
