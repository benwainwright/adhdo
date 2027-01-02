import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DEFAULT_TIME_ZONE, findLocalDate, findPlanWeek, preferences } from '@starter/core';
import { afterEach, expect, it, vi } from 'bun:test';
import { App } from '#src/app/App.tsx';
import { fetchApi } from '#src/data/client.ts';
import { BATHROOM, CLEANING, DENTIST, PASSPORT, SHELVES } from '#stories/sample-data.ts';
import { chooseFromMenu } from '#test/support/choose-from-menu.ts';
import { ADA, ADMIN, stubApi } from '#test/support/stub-api.ts';

const SIGNED_IN = {
  'GET /api/session': [{ user: { ...ADA, status: 'active' } }],
  'GET /api/inbox': [{ items: [DENTIST] }],
  'GET /api/notes': [{ items: [BATHROOM] }],
  'GET /api/engagement': [{ lastActiveAt: null }],
  'GET /api/preferences': [preferences.parse({})],
  'GET /api/push': [{ publicKey: null, devices: [] }],
  'GET /api/access-keys': [{ keys: [] }],
  'GET /api/calendar': [{ kind: 'unavailable', checkedAt: null, busy: [] }],
  'GET /api/tasks': [{ tasks: [{ ...PASSPORT, consideredAt: new Date().toISOString() }] }],
  'GET /api/tasks/finished': [{ tasks: [] }],
  'GET /api/check-ins/latest': [{ checkIn: null }],
  'GET /api/check-ins/recent': [{ checkIns: [] }],
  'GET /api/plans/latest': [{ plan: null }],
  'GET /api/projects': [{ projects: [SHELVES] }],
  'GET /api/responsibilities': [{ responsibilities: [CLEANING] }],
} satisfies Parameters<typeof stubApi>[0];

const press = async (name: string) => {
  await userEvent.click(await screen.findByRole('button', { name }));
};

const visit = async (name: string) => {
  await userEvent.click(await screen.findByRole('link', { name }));
};

afterEach(() => {
  history.replaceState(null, '', '/');
});

it('signs a member in and out', async () => {
  stubApi({
    ...SIGNED_IN,
    'GET /api/session': [{ user: null }],
    'POST /api/session': [{ user: { ...ADA, status: 'active' } }],
    'DELETE /api/session': [{ user: null }],
  });
  render(<App />);
  await userEvent.type(await screen.findByLabelText('Email'), ADA.email);
  await userEvent.type(screen.getByLabelText('Password'), 'a long password');
  await press('Sign in');
  await visit('Settings');
  expect(screen.getByText(ADA.email)).toBeVisible();
  expect(screen.queryByRole('heading', { name: 'Accounts' })).toBeNull();
  await press('Sign out');
  expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeVisible();
});

it('lets an administrator approve an account', async () => {
  stubApi({
    'GET /api/session': [{ user: ADMIN }],
    'GET /api/accounts': [{ accounts: [ADMIN, ADA] }],
    [`POST /api/accounts/${ADA.id}/approval`]: [{ ...ADA, status: 'active' }],
  });
  render(<App />);
  await visit('Settings');
  await press('Approve ada@example.com');
  expect(await screen.findByText('ada@example.com can now sign in.')).toBeVisible();
  expect(screen.getAllByText('Active')).toHaveLength(2);
});

it('captures a thought, and lets one that couldn’t be saved be saved again', async () => {
  const api = stubApi({ ...SIGNED_IN, 'GET /api/inbox': [{ items: [] }] });
  render(<App />);
  await press('Add a thought');
  const field = screen.getByLabelText('What’s on your mind?');
  await userEvent.type(field, 'book dentist{Enter}');
  expect(field).toHaveValue('');
  expect(field).not.toBeVisible();
  await press('Add a thought, 1 not saved');
  api.answer('POST /api/inbox', [{}, 201]);
  await press('Save again: book dentist');
  expect(await screen.findByText('Saved to your inbox.')).toBeVisible();
  expect(screen.queryByText('book dentist')).toBeNull();
});

it('opens ready to add what another app shared', async () => {
  history.replaceState(null, '', '/?title=Soup');
  stubApi(SIGNED_IN);
  render(<App />);
  const field = await screen.findByLabelText('What’s on your mind?');
  expect(field).toHaveValue('Soup');
  expect(field).toBeVisible();
});

it('suggests something that fits after asking about energy', async () => {
  const api = stubApi({ ...SIGNED_IN, 'POST /api/check-ins': [{}, 201] });
  render(<App />);
  const low = await screen.findByRole('button', { name: 'Low' });
  const on = findLocalDate(new Date(), DEFAULT_TIME_ZONE);
  const checkIn = { id: DENTIST.id, energy: 'low', on };
  api.answer('GET /api/check-ins/latest', [{ checkIn }]);
  await userEvent.click(low);
  expect(await screen.findByRole('region', { name: 'What might fit' })).toBeVisible();
  expect(await screen.findByRole('heading', { name: 'Renew passport' })).toBeVisible();
});

it('welcomes someone back, and suggests a gentle week', async () => {
  stubApi({ ...SIGNED_IN, 'GET /api/engagement': [{ lastActiveAt: '2026-01-01T12:00:00.000Z' }] });
  render(<App />);
  expect(await screen.findByRole('region', { name: 'Welcome back' })).toBeVisible();
  await userEvent.click(screen.getByRole('link', { name: 'plan a small week' }));
  expect(await screen.findByLabelText('How would you like this week to feel?')).toHaveValue(
    'recovery',
  );
  await visit('Home');
  await press('Just carry on');
  expect(screen.queryByRole('region', { name: 'Welcome back' })).toBeNull();
});

it('approves a plan for the week,with a reminder of what is in the inbox', async () => {
  const week = findPlanWeek(findLocalDate(new Date(), DEFAULT_TIME_ZONE));
  stubApi({ ...SIGNED_IN, [`PUT /api/plans/${week}`]: [{}] });
  render(<App />);
  await visit('Week');
  expect(await screen.findByText(/^One thing is waiting to be sorted/)).toBeVisible();
  await press('Save this plan');
  expect(await screen.findByText(/^That’s your week/)).toBeVisible();
});

it('waits for the calendar before working out a plan', async () => {
  const { fetch } = stubApi(SIGNED_IN);
  const answer = fetch.getMockImplementation();
  const calendar = Promise.withResolvers<undefined>();
  fetch.mockImplementation(async (input, init) => {
    await (input.endsWith('/api/calendar') ? calendar.promise : undefined);
    return answer?.(input, init) ?? Response.error();
  });
  render(<App />);
  await visit('Week');
  expect(await screen.findByRole('heading', { name: 'Week' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Save this plan' })).toBeNull();
  calendar.resolve(undefined);
  expect(await screen.findByRole('button', { name: 'Save this plan' })).toBeVisible();
});

it('mentions the inbox on Home once something has waited a while', async () => {
  const on = findLocalDate(new Date(), DEFAULT_TIME_ZONE);
  stubApi({
    ...SIGNED_IN,
    'GET /api/inbox': [{ items: [{ ...DENTIST, createdAt: '2026-01-01T12:00:00.000Z' }] }],
    'GET /api/check-ins/latest': [{ checkIn: { id: DENTIST.id, energy: 'medium', on } }],
  });
  render(<App />);
  expect(await screen.findByText('One thing is waiting to be sorted.')).toBeVisible();
});

it('goes through the inbox one at a time, or all at once', async () => {
  const items = [DENTIST, { ...DENTIST, id: PASSPORT.id, text: 'gift idea' }];
  stubApi({ ...SIGNED_IN, 'GET /api/inbox': [{ items }] });
  render(<App />);
  await visit('Inbox');
  await press('Skip for now: gift idea');
  await press('Skip for now: book dentist');
  expect(await screen.findByText(/^That’s plenty for now/)).toBeVisible();
  await press('Sort a few more');
  expect(screen.queryByRole('button', { name: 'Delete: book dentist' })).toBeNull();
  await press('See all 2');
  expect(screen.getByRole('button', { name: 'Delete: book dentist' })).toBeVisible();
  await press('One at a time');
  expect(screen.queryByRole('button', { name: 'Delete: book dentist' })).toBeNull();
});

it('turns something from the inbox into a task', async () => {
  const api = stubApi({
    ...SIGNED_IN,
    [`PUT /api/inbox/${DENTIST.id}/outcome`]: [{ kind: 'task' }],
  });
  render(<App />);
  await visit('Inbox');
  await chooseFromMenu('book dentist', 'Make it a task with details');
  const form = screen.getByRole('form', { name: 'New task' });
  expect(within(form).getByLabelText('Title')).toHaveValue('book dentist');
  api.answer('GET /api/inbox', [{ items: [] }]);
  await press('Save task');
  expect(await screen.findByText('Now a task.')).toBeVisible();
  expect(await screen.findByText(/^Nothing here/)).toBeVisible();
});

it.each([
  { kind: 'project', extra: {}, notice: 'Now a project.' },
  {
    kind: 'responsibility',
    extra: { 'Roughly how many days between times': '180' },
    notice: 'Now a responsibility.',
  },
])('turns something from the inbox into a $kind', async ({ kind, extra, notice }) => {
  stubApi({ ...SIGNED_IN, [`PUT /api/inbox/${DENTIST.id}/outcome`]: [{ kind }] });
  render(<App />);
  await visit('Inbox');
  await chooseFromMenu('book dentist', `Make it a ${kind}`);
  for (const [label, value] of Object.entries(extra)) {
    await userEvent.type(screen.getByLabelText(label), value);
  }
  await press(`Save ${kind}`);
  expect(await screen.findByText(notice)).toBeVisible();
});

it.each([
  { list: 'Tasks', add: 'New task', save: 'Save task', request: 'POST /api/tasks' },
  { list: 'Projects', add: 'New project', save: 'Save project', request: 'POST /api/projects' },
])('carries a title to the page for a $add', async ({ list, add, save, request }) => {
  const { fetch } = stubApi({ ...SIGNED_IN, [request]: [{}, 201] });
  render(<App />);
  await visit(list);
  await press(add);
  await userEvent.type(screen.getByLabelText('Title'), 'Plan a trip');
  await visit('Advanced');
  expect(screen.getByRole('heading', { name: add })).toBeVisible();
  expect(screen.getByLabelText('Title')).toHaveValue('Plan a trip');
  await userEvent.selectOptions(screen.getByLabelText('How much it matters'), 'high');
  await press(save);
  expect(await screen.findByRole('heading', { name: list })).toBeVisible();
  const sent = fetch.mock.calls.find(([, init]) => init?.method === 'POST')?.[1]?.body;
  const details = { title: 'Plan a trip', importance: 'high' };
  expect(await new Response(sent).json()).toMatchObject(details);
});

it.each([
  { list: 'Tasks', item: PASSPORT, heading: 'Edit task' },
  { list: 'Projects', item: SHELVES, heading: 'Edit project' },
])('changes everything about one of $list on a page of its own', async (example) => {
  const { list, item, heading } = example;
  const path = `/${list.toLowerCase()}/${item.id}`;
  stubApi({ ...SIGNED_IN, [`PUT /api${path}`]: [{}] });
  render(<App />);
  await visit(list);
  await chooseFromMenu(item.title, 'Edit');
  await visit('Advanced');
  expect(location.pathname).toBe(path);
  expect(screen.getByRole('heading', { name: heading })).toBeVisible();
  await press('Save');
  expect(await screen.findByText('Saved.')).toBeVisible();
  expect(await screen.findByRole('heading', { name: list })).toBeVisible();
});

it.each(['tasks', 'projects'])('says when something has gone from %s', async (list) => {
  history.replaceState(null, '', `/${list}/${DENTIST.id}`);
  stubApi(SIGNED_IN);
  render(<App />);
  expect(await screen.findByText(/isn’t here any more\.$/)).toBeVisible();
  await press('Back');
  expect(location.pathname).toBe(`/${list}`);
});

it('shows projects and responsibilities, and recovers when they can’t be loaded', async () => {
  const api = stubApi({
    ...SIGNED_IN,
    'GET /api/projects': [{}, 500],
    'GET /api/responsibilities': [{}, 500],
  });
  render(<App />);
  await visit('Projects');
  const retryProjects = await screen.findByRole('button', { name: /try again/i });
  api.answer('GET /api/projects', SIGNED_IN['GET /api/projects']);
  await userEvent.click(retryProjects);
  expect(await screen.findByRole('heading', { name: 'Build shelves' })).toBeVisible();
  await visit('Responsibilities');
  const retryResponsibilities = await screen.findByRole('button', { name: /try again/i });
  api.answer('GET /api/responsibilities', SIGNED_IN['GET /api/responsibilities']);
  await userEvent.click(retryResponsibilities);
  expect(await screen.findByRole('heading', { name: 'Clean the bathroom' })).toBeVisible();
});

it('deletes a note', async () => {
  stubApi({
    ...SIGNED_IN,
    [`PUT /api/inbox/${BATHROOM.id}/outcome`]: [{ kind: 'discarded' }],
  });
  render(<App />);
  await visit('Inbox');
  await press('Delete: clean bathroom');
  expect(await screen.findByText('Deleted.')).toBeVisible();
});

it('adds a task without capturing it first', async () => {
  stubApi({ ...SIGNED_IN, 'POST /api/tasks': [PASSPORT, 201] });
  render(<App />);
  await visit('Tasks');
  await press('New task');
  await userEvent.type(screen.getByLabelText('Title'), 'Renew passport');
  await press('Save task');
  expect(await screen.findByText('Added to your tasks.')).toBeVisible();
});

it('puts a note back in the inbox', async () => {
  const api = stubApi({
    ...SIGNED_IN,
    [`PUT /api/inbox/${BATHROOM.id}/outcome`]: [{ kind: 'unprocessed' }],
  });
  render(<App />);
  await visit('Inbox');
  await screen.findByText('clean bathroom');
  api.answer('GET /api/notes', [{ items: [] }]);
  await press('Back to inbox: clean bathroom');
  expect(await screen.findByText('Back in your inbox.')).toBeVisible();
  expect(await screen.findByText('Nothing kept as a note.')).toBeVisible();
});

it('finishes a task and brings it back', async () => {
  const path = `POST /api/tasks/${PASSPORT.id}/changes`;
  const finished = { ...PASSPORT, status: 'completed', finishedAt: '2027-01-04T12:00:00.000Z' };
  const api = stubApi({ ...SIGNED_IN, [path]: [finished] });
  render(<App />);
  await visit('Tasks');
  await screen.findByRole('heading', { name: 'Renew passport' });
  api.answer('GET /api/tasks', [{ tasks: [] }]);
  api.answer('GET /api/tasks/finished', [{ tasks: [finished] }]);
  await press('Done: Renew passport');
  expect(await screen.findByText('Done. Nice one.')).toBeVisible();
  await visit('Finished tasks');
  expect(await screen.findByText('Done on Mon 4 Jan')).toBeVisible();
  await press('Bring back: Renew passport');
  expect(await screen.findByText('Back in your tasks.')).toBeVisible();
});

it('preserves write options and explicit cache policies', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({}));
  vi.stubGlobal('fetch', fetch);
  await fetchApi('/api/example');
  expect(fetch).toHaveBeenCalledWith('/api/example', { cache: 'no-cache' });
  const request = new Request('https://example.test/', { method: 'PUT' });
  await fetchApi(request);
  expect(fetch).toHaveBeenCalledWith(request, {});
  await fetchApi('/api/example', { method: 'POST' });
  expect(fetch).toHaveBeenCalledWith('/api/example', { method: 'POST' });
  await fetchApi('/api/example', { method: 'GET', cache: 'no-store' });
  expect(fetch).toHaveBeenCalledWith('/api/example', { method: 'GET', cache: 'no-store' });
});
