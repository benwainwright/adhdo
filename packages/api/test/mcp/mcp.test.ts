import { inboxList, projectList, responsibilityList, taskList } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { ADMIN, withAccounts } from '#test/support/accounts-app.ts';
import { connectMcp } from '#test/support/connect-mcp.ts';
import { createKeyWith } from '#test/support/create-key.ts';

const LEFT_TO_THE_APP = [
  'PUT /api/plans/:week',
  'POST /api/check-ins',
  'DELETE /api/responsibilities/:id/completions/:completionId',
];
const ID = /[\da-f]{8}-[\da-f-]{27}/g;
const AREAS = /^\/api\/(?:inbox|notes|tasks|projects|responsibilities|plans|check-ins)/;

type CallTool = Awaited<ReturnType<typeof connectMcp>>['callTool'];

async function sortInbox(callTool: CallTool) {
  const outcomes = [
    { kind: 'task', task: { title: 'Book dentist' } },
    { kind: 'project', project: { title: 'Garden' } },
    { kind: 'responsibility', responsibility: { title: 'Water plants', intervalDays: 7 } },
    { kind: 'note' },
    { kind: 'discarded' },
    { kind: 'unprocessed' },
  ];
  for (const outcome of outcomes) {
    await callTool('capture', { text: outcome.kind });
    const listed = await callTool('list_inbox');
    const { items } = inboxList.parse(JSON.parse(listed.text));
    const sorted = await callTool('sort_inbox_item', { id: items[0]?.id, outcome });
    expect(sorted.isError).toBe(false);
  }
}

async function readIds(callTool: CallTool) {
  const read = async (name: string): Promise<unknown> => {
    const { text } = await callTool(name);
    return JSON.parse(text);
  };
  const { tasks } = taskList.parse(await read('list_tasks'));
  const { projects } = projectList.parse(await read('list_projects'));
  const { responsibilities } = responsibilityList.parse(await read('list_responsibilities'));
  return { task: tasks[0]?.id, project: projects[0]?.id, duty: responsibilities[0]?.id };
}

async function changeEverything(callTool: CallTool) {
  const { task, project, duty } = await readIds(callTool);
  const garden = { title: 'Front garden' };
  const duties = { title: 'Water plants', intervalDays: 5 };
  return [
    await callTool('create_task', { task: { title: 'Call mum' } }),
    await callTool('update_task', { id: task, task: { title: 'Book the dentist' } }),
    await callTool('split_task', { id: task, steps: ['Find the number', 'Call'] }),
    await callTool('change_task', { id: task, change: { kind: 'complete' } }),
    await callTool('create_project', { project: garden }),
    await callTool('update_project', { id: project, project: garden }),
    await callTool('change_project', { id: project, change: { kind: 'pause' } }),
    await callTool('create_responsibility', { responsibility: duties }),
    await callTool('update_responsibility', { id: duty, responsibility: duties }),
    await callTool('change_responsibility', { id: duty, change: { kind: 'resume' } }),
    await callTool('complete_responsibility', { id: duty, on: '2027-01-04' }),
    await callTool('list_notes'),
    await callTool('list_finished_tasks'),
    await callTool('get_weekly_plan'),
    await callTool('get_energy'),
    await callTool('list_energy'),
  ];
}

it(
  'offers everything an assistant may do, and leaves the rest to the app',
  withAccounts(async ({ app, send, cookieFor }) => {
    const { secret } = await createKeyWith(send, await cookieFor(ADMIN))('change');
    const { client, callTool } = await connectMcp(app, secret);
    expect(client.getInstructions()).toContain('Never invent one');
    const fetch = vi.spyOn(app, 'fetch');
    await sortInbox(callTool);
    const answers = await changeEverything(callTool);
    expect(answers.filter(({ isError }) => isError)).toEqual([]);
    const sent = new Set(
      fetch.mock.calls.map(
        ([{ method, url }]) => `${method} ${new URL(url).pathname.replaceAll(ID, '*')}`,
      ),
    );
    const unused = app.routes
      .filter(({ path, method }) => AREAS.test(path) && method !== 'ALL')
      .map(({ method, path }) => `${method} ${path}`)
      .filter((route) => !sent.has(route.replaceAll(/:\w+/g, '*')));
    expect(new Set(unused)).toEqual(new Set(LEFT_TO_THE_APP));
  }),
);

it(
  'lets a reading key look but not change, and explains refusals',
  withAccounts(async ({ app, send, cookieFor }) => {
    const cookie = await cookieFor(ADMIN);
    const create = createKeyWith(send, cookie);
    const { secret } = await create('read');
    const reader = await connectMcp(app, secret);
    const { tools } = await reader.client.listTools();
    expect(tools.every(({ annotations }) => annotations?.readOnlyHint === true)).toBe(true);
    const changer = await create('change');
    const { callTool } = await connectMcp(app, changer.secret);
    const missing = { id: '3f0e7f3a-6f0b-4c53-9d0b-6d2f6f0a1b2c', change: { kind: 'wait' } };
    const answer = await callTool('change_task', missing);
    expect(answer).toEqual({ isError: true, text: '{"error":"No such task"}' });
    const invented = { task: { title: 'Call', dueDate: 'soon' } };
    expect(await callTool('create_task', invented)).toHaveProperty('isError', true);
    expect(await send('/api/mcp', { cookie })).toHaveProperty('status', 401);
  }),
);
