import { taskList } from '@starter/core';
import { expect, it } from 'bun:test';
import { ADA, ADMIN, withAccounts } from '#test/support/accounts-app.ts';

const PROJECT = { id: '7d204e30-ac77-4e20-9f51-3b4c5d6e7f80', title: 'Sort out money' };
const TAX = {
  id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e',
  title: 'File tax return',
  projectId: PROJECT.id,
  dueDate: '2027-01-31',
  importance: 'high',
};
const STEPS = {
  steps: [
    { id: 'ffffffff-9b66-4d1f-8e40-2a3b4c5d6e7f', title: 'Find the letter' },
    { id: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f', title: 'Sign in to the site' },
  ],
};
const PATH = `/api/tasks/${TAX.id}/steps`;

it(
  'splits a task into steps in order, and leaves its deadline alone',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    await send('/api/projects', { method: 'POST', cookie, body: PROJECT });
    await send('/api/tasks', { method: 'POST', cookie, body: TAX });
    const split = await send(PATH, { method: 'POST', cookie, body: STEPS });
    expect(await split.json()).toMatchObject({ ...TAX, parentId: null });
    await send(PATH, { method: 'POST', cookie, body: STEPS });
    const listed = await send('/api/tasks', { cookie });
    const shared = {
      parentId: TAX.id,
      projectId: PROJECT.id,
      importance: 'high',
      dueDate: null,
      estimateMinutes: null,
      effort: 'unknown',
    };
    expect(taskList.parse(await listed.json()).tasks).toMatchObject([
      TAX,
      ...STEPS.steps.map((step) => ({ ...step, ...shared })),
    ]);
    const refused = await send(PATH, { method: 'POST', cookie, body: { steps: [] } });
    expect(refused.status).toBe(400);
  }),
);

it(
  'keeps how long a step takes, and forgets how often the task was put off',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    await send('/api/tasks', { method: 'POST', cookie, body: { ...TAX, projectId: null } });
    const defer = { method: 'POST', cookie, body: { kind: 'defer', until: '2027-02-01' } };
    const deferred = await send(`/api/tasks/${TAX.id}/changes`, defer);
    expect(await deferred.json()).toMatchObject({ timesDeferred: 1 });
    const steps = [{ ...STEPS.steps[0], estimateMinutes: 10 }];
    const split = await send(PATH, { method: 'POST', cookie, body: { steps } });
    expect(await split.json()).toMatchObject({ timesDeferred: 0 });
    const listed = await send('/api/tasks', { cookie });
    const { tasks } = taskList.parse(await listed.json());
    expect(tasks.find(({ parentId }) => parentId === TAX.id)?.estimateMinutes).toBe(10);
  }),
);

it(
  'only splits a person’s own tasks',
  withAccounts(async ({ approveAda, cookieFor, send }) => {
    await approveAda();
    const cookie = await cookieFor(ADMIN);
    const ada = await cookieFor(ADA);
    await send('/api/tasks', { method: 'POST', cookie, body: { ...TAX, projectId: null } });
    const refused = await send(PATH, { method: 'POST', cookie: ada, body: STEPS });
    expect(refused.status).toBe(404);
    const listed = await send('/api/tasks', { cookie });
    expect(taskList.parse(await listed.json()).tasks).toHaveLength(1);
  }),
);
